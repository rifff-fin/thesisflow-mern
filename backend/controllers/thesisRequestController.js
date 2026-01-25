const ThesisRequest = require('../models/ThesisRequest');
const ThesisGroup = require('../models/ThesisGroup');
const User = require('../models/User');
const { createNotification } = require('./notificationController');

// Send supervisor request
exports.sendSupervisorRequest = async (req, res) => {
  try {
    const { groupId, supervisorId, message } = req.body;
    const senderId = req.user.id;

    // Check if group exists
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if sender is a member
    const isMember = group.members.some(
      (member) => member.user.toString() === senderId
    );
    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Only group members can send supervisor requests',
      });
    }

    // Check if supervisor exists and is available
    const supervisor = await User.findById(supervisorId);
    if (!supervisor || supervisor.role !== 'supervisor') {
      return res.status(404).json({
        success: false,
        message: 'Supervisor not found',
      });
    }

    // Check if already has a pending request
    const existingRequest = await ThesisRequest.findOne({
      group: groupId,
      supervisor: supervisorId,
      status: 'pending',
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'A pending request already exists for this supervisor',
      });
    }

    // Create request
    const request = await ThesisRequest.create({
      type: 'supervisor_request',
      group: groupId,
      supervisor: supervisorId,
      sender: senderId,
      message,
    });

    const populatedRequest = await ThesisRequest.findById(request._id)
      .populate('sender', 'name email studentId')
      .populate('supervisor', 'name email department')
      .populate('group', 'name topic');

    // Create notification for supervisor
    await createNotification({
      recipient: supervisorId,
      sender: senderId,
      type: 'supervisor_request',
      title: 'New Supervisor Request',
      message: `${req.user.name} has requested you to supervise their group: ${group.name}`,
      link: '/requests',
      relatedId: request._id,
      relatedModel: 'ThesisRequest',
    });

    res.status(201).json({
      success: true,
      data: populatedRequest,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Send group join request
exports.sendGroupJoinRequest = async (req, res) => {
  try {
    const { groupId, message } = req.body;
    const senderId = req.user.id;

    // Check if group exists
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if already a member
    const isMember = group.members.some(
      (member) => member.user.toString() === senderId
    );
    if (isMember) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this group',
      });
    }

    // Get group leader
    const leader = group.members.find((member) => member.role === 'leader');
    if (!leader) {
      return res.status(400).json({
        success: false,
        message: 'Group has no leader',
      });
    }

    // Check for existing pending request
    const existingRequest = await ThesisRequest.findOne({
      group: groupId,
      sender: senderId,
      status: 'pending',
      type: 'group_join_request',
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'A pending join request already exists',
      });
    }

    // Create request
    const request = await ThesisRequest.create({
      type: 'group_join_request',
      group: groupId,
      sender: senderId,
      receiver: leader.user,
      message,
    });

    const populatedRequest = await ThesisRequest.findById(request._id)
      .populate('sender', 'name email studentId interests skills')
      .populate('receiver', 'name email')
      .populate('group', 'name topic');

    // Create notification for group leader
    await createNotification({
      recipient: leader.user,
      sender: senderId,
      type: 'group_invitation',
      title: 'New Group Join Request',
      message: `${req.user.name} wants to join your group: ${group.name}`,
      link: '/requests',
      relatedId: request._id,
      relatedModel: 'ThesisRequest',
    });

    res.status(201).json({
      success: true,
      data: populatedRequest,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get requests for current user
exports.getMyRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, status } = req.query;

    const filter = {
      $or: [{ sender: userId }, { receiver: userId }, { supervisor: userId }],
    };

    if (type) filter.type = type;
    if (status) filter.status = status;

    const requests = await ThesisRequest.find(filter)
      .populate('sender', 'name email studentId')
      .populate('receiver', 'name email')
      .populate('supervisor', 'name email department')
      .populate('group', 'name topic')
      .sort('-createdAt');

    res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Respond to supervisor request
exports.respondToSupervisorRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, responseMessage } = req.body;
    const userId = req.user.id;

    const request = await ThesisRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found',
      });
    }

    // Check if user is the supervisor
    if (request.supervisor.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request already processed',
      });
    }

    // Update request
    request.status = status;
    request.responseMessage = responseMessage;
    request.respondedAt = Date.now();
    await request.save();

    // If accepted, update group
    if (status === 'accepted') {
      const group = await ThesisGroup.findById(request.group);
      if (group) {
        group.supervisor = userId;
        group.status = 'active';
        await group.save();

        // Update supervisor's current supervisees count
        await User.findByIdAndUpdate(userId, {
          $inc: { currentSupervisees: 1 },
        });
      }
    }

    const updatedRequest = await ThesisRequest.findById(requestId)
      .populate('sender', 'name email')
      .populate('supervisor', 'name email')
      .populate('group', 'name topic');

    // Notify sender about response
    await createNotification({
      recipient: request.sender,
      sender: userId,
      type: status === 'accepted' ? 'request_accepted' : 'request_rejected',
      title: status === 'accepted' ? 'Supervisor Request Accepted' : 'Supervisor Request Rejected',
      message: status === 'accepted' 
        ? `${req.user.name} has accepted your supervisor request for ${updatedRequest.group.name}`
        : `${req.user.name} has rejected your supervisor request for ${updatedRequest.group.name}`,
      link: '/requests',
      relatedId: requestId,
      relatedModel: 'ThesisRequest',
    });

    res.json({
      success: true,
      data: updatedRequest,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Respond to group join request
exports.respondToGroupJoinRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, responseMessage, assignedRole } = req.body;
    const userId = req.user.id;

    const request = await ThesisRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found',
      });
    }

    // Check if user is the receiver (group leader)
    if (request.receiver.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request already processed',
      });
    }

    // Update request
    request.status = status;
    request.responseMessage = responseMessage;
    request.respondedAt = Date.now();
    await request.save();

    // If accepted, add member to group
    if (status === 'accepted') {
      const group = await ThesisGroup.findById(request.group);
      if (group) {
        group.members.push({
          user: request.sender,
          role: assignedRole || 'member',
        });
        await group.save();
      }
    }

    const updatedRequest = await ThesisRequest.findById(requestId)
      .populate('sender', 'name email')
      .populate('receiver', 'name email')
      .populate('group', 'name topic');

    // Notify sender about response
    await createNotification({
      recipient: request.sender,
      sender: userId,
      type: status === 'accepted' ? 'request_accepted' : 'request_rejected',
      title: status === 'accepted' ? 'Group Join Request Accepted' : 'Group Join Request Rejected',
      message: status === 'accepted'
        ? `${req.user.name} has accepted your request to join ${updatedRequest.group.name}`
        : `${req.user.name} has rejected your request to join ${updatedRequest.group.name}`,
      link: '/groups',
      relatedId: requestId,
      relatedModel: 'ThesisRequest',
    });

    res.json({
      success: true,
      data: updatedRequest,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Cancel request
exports.cancelRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user.id;

    const request = await ThesisRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found',
      });
    }

    // Only sender can cancel
    if (request.sender.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only cancel pending requests',
      });
    }

    await request.deleteOne();

    res.json({
      success: true,
      message: 'Request cancelled successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};