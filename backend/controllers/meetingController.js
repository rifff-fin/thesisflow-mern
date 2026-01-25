const Meeting = require('../models/Meeting');
const ThesisGroup = require('../models/ThesisGroup');
const User = require('../models/User');
const { createNotification } = require('./notificationController');

// Create a meeting or meeting request
exports.createMeeting = async (req, res) => {
  try {
    const {
      title,
      description,
      type,
      participantId,
      groupId,
      scheduledDate,
      duration,
      location,
      meetingLink,
      agenda,
      isRequest,
      requestMessage,
    } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    const meetingData = {
      title,
      description,
      organizer: userId,
      type,
      scheduledDate,
      duration,
      location,
      meetingLink,
      agenda,
      isRequest: isRequest || false,
      requestMessage: requestMessage || '',
    };

    // If it's a request (student requesting supervisor), set status to pending
    if (isRequest) {
      meetingData.status = 'pending';
    }

    if (type === 'one_on_one') {
      if (!participantId) {
        return res.status(400).json({
          success: false,
          message: 'Participant is required for one-on-one meetings',
        });
      }
      meetingData.participant = participantId;
      meetingData.participants = [userId, participantId];
    } else if (type === 'group') {
      if (!groupId) {
        return res.status(400).json({
          success: false,
          message: 'Group is required for group meetings',
        });
      }

      const group = await ThesisGroup.findById(groupId);
      if (!group) {
        return res.status(404).json({
          success: false,
          message: 'Group not found',
        });
      }

      meetingData.group = groupId;
      // Include all members and supervisor
      const allParticipants = group.members.map((m) => m.user);
      if (group.supervisor) {
        allParticipants.push(group.supervisor);
      }
      meetingData.participants = allParticipants;
    }

    const meeting = await Meeting.create(meetingData);

    const populatedMeeting = await Meeting.findById(meeting._id)
      .populate('organizer', 'name email')
      .populate('participant', 'name email')
      .populate('participants', 'name email')
      .populate('group', 'name topic');

    // Create notifications for participants
    const notificationPromises = [];
    if (isRequest) {
      // Notify participants about meeting request
      meetingData.participants.forEach(participantId => {
        if (participantId.toString() !== userId) {
          notificationPromises.push(
            createNotification({
              recipient: participantId,
              sender: userId,
              type: 'meeting_request',
              title: 'New Meeting Request',
              message: `${req.user.name} has requested a meeting: ${title}`,
              link: '/meetings',
              relatedId: meeting._id,
              relatedModel: 'Meeting',
            })
          );
        }
      });
    } else {
      // Notify participants about scheduled meeting
      meetingData.participants.forEach(participantId => {
        if (participantId.toString() !== userId) {
          notificationPromises.push(
            createNotification({
              recipient: participantId,
              sender: userId,
              type: 'meeting_scheduled',
              title: 'Meeting Scheduled',
              message: `${req.user.name} has scheduled a meeting: ${title}`,
              link: '/meetings',
              relatedId: meeting._id,
              relatedModel: 'Meeting',
            })
          );
        }
      });
    }
    await Promise.all(notificationPromises);

    res.status(201).json({
      success: true,
      data: populatedMeeting,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all meetings for current user
exports.getMyMeetings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, type } = req.query;

    const filter = {
      $or: [{ organizer: userId }, { participants: userId }],
    };

    if (status) filter.status = status;
    if (type) filter.type = type;

    const meetings = await Meeting.find(filter)
      .populate('organizer', 'name email')
      .populate('participant', 'name email')
      .populate('participants', 'name email studentId')
      .populate('group', 'name topic members')
      .sort('scheduledDate');

    res.json({
      success: true,
      count: meetings.length,
      data: meetings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single meeting
exports.getMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id)
      .populate('organizer', 'name email department')
      .populate('participant', 'name email studentId')
      .populate('participants', 'name email studentId')
      .populate('group', 'name topic members')
      .populate('attendees', 'name email');

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found',
      });
    }

    res.json({
      success: true,
      data: meeting,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update meeting
exports.updateMeeting = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const userId = req.user.id;
    const updates = req.body;

    const meeting = await Meeting.findById(meetingId);

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found',
      });
    }

    // Only organizer can update
    if (meeting.organizer.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only the organizer can update this meeting',
      });
    }

    // Update allowed fields
    const allowedUpdates = [
      'title',
      'description',
      'scheduledDate',
      'duration',
      'location',
      'meetingLink',
      'agenda',
      'status',
      'notes',
    ];

    allowedUpdates.forEach((field) => {
      if (updates[field] !== undefined) {
        meeting[field] = updates[field];
      }
    });

    // If rescheduling, update status
    if (updates.scheduledDate && meeting.status === 'scheduled') {
      meeting.status = 'rescheduled';
    }

    await meeting.save();

    const updatedMeeting = await Meeting.findById(meetingId)
      .populate('organizer', 'name email')
      .populate('participant', 'name email')
      .populate('participants', 'name email')
      .populate('group', 'name topic');

    res.json({
      success: true,
      data: updatedMeeting,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Mark attendance
exports.markAttendance = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { attendeeIds } = req.body;
    const userId = req.user.id;

    const meeting = await Meeting.findById(meetingId);

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found',
      });
    }

    // Only organizer can mark attendance
    if (meeting.organizer.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only the organizer can mark attendance',
      });
    }

    meeting.attendees = attendeeIds;
    meeting.status = 'completed';
    await meeting.save();

    const updatedMeeting = await Meeting.findById(meetingId)
      .populate('organizer', 'name email')
      .populate('attendees', 'name email studentId');

    res.json({
      success: true,
      data: updatedMeeting,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Cancel meeting
exports.cancelMeeting = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const userId = req.user.id;

    const meeting = await Meeting.findById(meetingId);

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found',
      });
    }

    // Only organizer can cancel
    if (meeting.organizer.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only the organizer can cancel this meeting',
      });
    }

    meeting.status = 'cancelled';
    await meeting.save();

    res.json({
      success: true,
      message: 'Meeting cancelled successfully',
      data: meeting,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get group meetings
exports.getGroupMeetings = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { status } = req.query;

    const filter = { group: groupId };
    if (status) filter.status = status;

    const meetings = await Meeting.find(filter)
      .populate('organizer', 'name email')
      .populate('participants', 'name email')
      .sort('scheduledDate');

    res.json({
      success: true,
      count: meetings.length,
      data: meetings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Respond to meeting request (Accept or Reject)
exports.respondToMeetingRequest = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { action, responseMessage, scheduledDate, duration, location, meetingLink } = req.body;
    const userId = req.user.id;

    const meeting = await Meeting.findById(meetingId);

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting request not found',
      });
    }

    // Check if user is the participant (supervisor being requested)
    const isParticipant = meeting.participants.some(
      (p) => p.toString() === userId
    );

    if (!isParticipant || meeting.organizer.toString() === userId) {
      return res.status(403).json({
        success: false,
        message: 'Only the requested participant can respond to this request',
      });
    }

    if (!meeting.isRequest || meeting.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This is not a pending meeting request',
      });
    }

    if (action === 'accept') {
      // Update meeting with supervisor's schedule
      meeting.status = 'scheduled';
      meeting.responseMessage = responseMessage || 'Request accepted';
      if (scheduledDate) meeting.scheduledDate = scheduledDate;
      if (duration) meeting.duration = duration;
      if (location) meeting.location = location;
      if (meetingLink) meeting.meetingLink = meetingLink;
    } else if (action === 'reject') {
      meeting.status = 'rejected';
      meeting.responseMessage = responseMessage || 'Request rejected';
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Use "accept" or "reject"',
      });
    }

    await meeting.save();

    const updatedMeeting = await Meeting.findById(meetingId)
      .populate('organizer', 'name email')
      .populate('participant', 'name email')
      .populate('participants', 'name email')
      .populate('group', 'name topic');

    // Send notification to organizer about acceptance/rejection
    if (action === 'accept') {
      await createNotification({
        recipient: meeting.organizer,
        sender: userId,
        type: 'meeting_accepted',
        title: 'Meeting Request Accepted',
        message: `${req.user.name} has accepted your meeting request: ${meeting.title}`,
        link: '/meetings',
        relatedId: meetingId,
        relatedModel: 'Meeting',
      });
    } else if (action === 'reject') {
      await createNotification({
        recipient: meeting.organizer,
        sender: userId,
        type: 'meeting_rejected',
        title: 'Meeting Request Rejected',
        message: `${req.user.name} has rejected your meeting request: ${meeting.title}`,
        link: '/meetings',
        relatedId: meetingId,
        relatedModel: 'Meeting',
      });
    }

    res.json({
      success: true,
      data: updatedMeeting,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};