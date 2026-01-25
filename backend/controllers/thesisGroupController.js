const ThesisGroup = require('../models/ThesisGroup');
const TaskBoard = require('../models/TaskBoard');
const User = require('../models/User');

// Create a new thesis group
exports.createGroup = async (req, res) => {
  try {
    const { name, topic, description, semester, category } = req.body;
    const userId = req.user.id;

    // Find the coordinator (assign to all groups)
    const coordinator = await User.findOne({ role: 'coordinator' });

    // Create the group
    const group = await ThesisGroup.create({
      name,
      topic,
      description,
      semester,
      category,
      coordinator: coordinator?._id,
      members: [
        {
          user: userId,
          role: 'leader', // Creator becomes the leader
        },
      ],
      status: 'forming',
    });

    // Create associated task board
    await TaskBoard.create({
      group: group._id,
    });

    const populatedGroup = await ThesisGroup.findById(group._id)
      .populate('members.user', 'name email studentId')
      .populate('coordinator', 'name email');

    res.status(201).json({
      success: true,
      data: populatedGroup,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all groups (with filters)
exports.getGroups = async (req, res) => {
  try {
    const { status, semester, category, search } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (semester) filter.semester = semester;
    if (category) filter.category = category;
    if (search) {
      filter.$text = { $search: search };
    }

    const groups = await ThesisGroup.find(filter)
      .populate('members.user', 'name email studentId')
      .populate('supervisor', 'name email department topics')
      .populate('defencePanel', 'scheduledDate venue overallGrade')
      .sort('-createdAt');

    res.json({
      success: true,
      count: groups.length,
      data: groups,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single group by ID
exports.getGroup = async (req, res) => {
  try {
    const group = await ThesisGroup.findById(req.params.id)
      .populate('members.user', 'name email studentId department')
      .populate('supervisor', 'name email department topics')
      .populate('defencePanel', 'name email department');

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    res.json({
      success: true,
      data: group,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get user's groups
exports.getMyGroups = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let query;
    
    // Coordinators can see all groups
    if (userRole === 'coordinator') {
      query = {};
    } else {
      // Students and supervisors see their own groups
      query = {
        $or: [
          { 'members.user': userId },
          { supervisor: userId }
        ]
      };
    }

    const groups = await ThesisGroup.find(query)
      .populate('members.user', 'name email studentId')
      .populate('supervisor', 'name email department')
      .populate('defencePanel', 'scheduledDate venue overallGrade status')
      .sort('-createdAt');

    res.json({
      success: true,
      count: groups.length,
      data: groups,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update group details
exports.updateGroup = async (req, res) => {
  try {
    const { name, topic, description, category } = req.body;
    const groupId = req.params.id;
    const userId = req.user.id;

    const group = await ThesisGroup.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if user is a member
    const isMember = group.members.some(
      (member) => member.user.toString() === userId
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this group',
      });
    }

    // Update allowed fields
    if (name) group.name = name;
    if (topic) group.topic = topic;
    if (description) group.description = description;
    if (category) group.category = category;

    await group.save();

    const updatedGroup = await ThesisGroup.findById(groupId)
      .populate('members.user', 'name email studentId')
      .populate('supervisor', 'name email department');

    res.json({
      success: true,
      data: updatedGroup,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Assign role to a group member
exports.assignRole = async (req, res) => {
  try {
    const { memberId, role } = req.body;
    const groupId = req.params.id;
    const userId = req.user.id;

    const group = await ThesisGroup.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if current user is the leader
    const currentMember = group.members.find(
      (member) => member.user.toString() === userId
    );

    if (!currentMember || currentMember.role !== 'leader') {
      return res.status(403).json({
        success: false,
        message: 'Only group leader can assign roles',
      });
    }

    // Find and update the member's role
    const memberIndex = group.members.findIndex(
      (member) => member.user.toString() === memberId
    );

    if (memberIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Member not found in this group',
      });
    }

    group.members[memberIndex].role = role;
    await group.save();

    const updatedGroup = await ThesisGroup.findById(groupId).populate(
      'members.user',
      'name email studentId'
    );

    res.json({
      success: true,
      data: updatedGroup,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Remove member from group
exports.removeMember = async (req, res) => {
  try {
    const { memberId } = req.body;
    const groupId = req.params.id;
    const userId = req.user.id;

    const group = await ThesisGroup.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if current user is the leader
    const currentMember = group.members.find(
      (member) => member.user.toString() === userId
    );

    if (!currentMember || currentMember.role !== 'leader') {
      return res.status(403).json({
        success: false,
        message: 'Only group leader can remove members',
      });
    }

    // Cannot remove the leader
    const memberToRemove = group.members.find(
      (member) => member.user.toString() === memberId
    );

    if (memberToRemove && memberToRemove.role === 'leader') {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove the group leader',
      });
    }

    // Remove member
    group.members = group.members.filter(
      (member) => member.user.toString() !== memberId
    );

    await group.save();

    const updatedGroup = await ThesisGroup.findById(groupId).populate(
      'members.user',
      'name email studentId'
    );

    res.json({
      success: true,
      data: updatedGroup,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get groups supervised by current user
exports.getSupervisedGroups = async (req, res) => {
  try {
    const userId = req.user.id;

    const groups = await ThesisGroup.find({
      supervisor: userId,
    })
      .populate('members.user', 'name email studentId')
      .sort('-createdAt');

    res.json({
      success: true,
      count: groups.length,
      data: groups,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};