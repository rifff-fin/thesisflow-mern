const Message = require('../models/Message');
const ThesisGroup = require('../models/ThesisGroup');
const mongoose = require('mongoose');
const { createNotification } = require('./notificationController');

// Send a message
exports.sendMessage = async (req, res) => {
  try {
    const { conversationType, receiverId, groupId, content, messageType } =
      req.body;
    const senderId = req.user.id;

    const messageData = {
      conversationType,
      sender: senderId,
      content,
      messageType: messageType || 'text',
    };

    if (conversationType === 'private') {
      if (!receiverId) {
        return res.status(400).json({
          success: false,
          message: 'Receiver is required for private messages',
        });
      }
      messageData.receiver = receiverId;
    } else if (conversationType === 'group') {
      if (!groupId) {
        return res.status(400).json({
          success: false,
          message: 'Group is required for group messages',
        });
      }

      // Verify sender is group member
      const group = await ThesisGroup.findById(groupId);
      if (!group) {
        return res.status(404).json({
          success: false,
          message: 'Group not found',
        });
      }

      const isMember = group.members.some(
        (member) => member.user.toString() === senderId
      );
      if (!isMember) {
        return res.status(403).json({
          success: false,
          message: 'Only group members can send messages',
        });
      }

      messageData.group = groupId;
    }

    const message = await Message.create(messageData);

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name email')
      .populate('receiver', 'name email')
      .populate('group', 'name');

    // Create notification for recipient(s)
    if (conversationType === 'private') {
      await createNotification({
        recipient: receiverId,
        sender: senderId,
        type: 'new_message',
        title: 'New Message',
        message: `${req.user.name} sent you a message`,
        link: `/chat?userId=${senderId}`,
        relatedId: message._id,
        relatedModel: 'Message',
      });
    } else if (conversationType === 'group') {
      // Notify all group members except sender
      const group = await ThesisGroup.findById(groupId).populate('members.user supervisor');
      const recipients = group.members
        .map(m => m.user._id.toString())
        .filter(id => id !== senderId);
      
      if (group.supervisor && group.supervisor._id.toString() !== senderId) {
        recipients.push(group.supervisor._id.toString());
      }

      await Promise.all(
        recipients.map(recipientId =>
          createNotification({
            recipient: recipientId,
            sender: senderId,
            type: 'new_message',
            title: 'New Group Message',
            message: `${req.user.name} sent a message in ${group.name}`,
            link: `/chat`,
            relatedId: message._id,
            relatedModel: 'Message',
          })
        )
      );
    }

    // Emit socket event (handled in socket.io setup)
    if (req.io) {
      if (conversationType === 'private') {
        req.io.to(`user_${receiverId}`).emit('new_message', populatedMessage);
        // Also emit to sender for real-time update
        req.io.to(`user_${senderId}`).emit('new_message', populatedMessage);
      } else {
        req.io.to(`group_${groupId}`).emit('new_message', populatedMessage);
      }
    }

    res.status(201).json({
      success: true,
      data: populatedMessage,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get private chat messages
exports.getPrivateMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;
    const { limit = 50, before } = req.query;

    const filter = {
      conversationType: 'private',
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId },
      ],
    };

    if (before) {
      filter.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(filter)
      .populate('sender', 'name email')
      .populate('receiver', 'name email')
      .sort('-createdAt')
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: messages.length,
      data: messages.reverse(), // Return in chronological order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get group chat messages
exports.getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { limit = 50, before } = req.query;
    const userId = req.user.id;

    // Verify user is group member
    const group = await ThesisGroup.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    const isMember = group.members.some(
      (member) => member.user.toString() === userId
    );
    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Only group members can view messages',
      });
    }

    const filter = {
      conversationType: 'group',
      group: groupId,
    };

    if (before) {
      filter.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(filter)
      .populate('sender', 'name email')
      .sort('-createdAt')
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: messages.length,
      data: messages.reverse(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Mark message as read
exports.markAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    if (message.conversationType === 'private') {
      // Only receiver can mark as read
      if (message.receiver.toString() !== userId) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized',
        });
      }

      message.isRead = true;
      message.readAt = Date.now();
    } else if (message.conversationType === 'group') {
      // Add user to readBy array if not already there
      if (!message.readBy.includes(userId)) {
        message.readBy.push(userId);
      }
    }

    await message.save();

    res.json({
      success: true,
      data: message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get conversation list for current user
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    const User = require('../models/User');

    // Get all private conversations with user details
    const privateConversations = await Message.aggregate([
      {
        $match: {
          conversationType: 'private',
          $or: [
            { sender: new mongoose.Types.ObjectId(userId) },
            { receiver: new mongoose.Types.ObjectId(userId) },
          ],
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ['$sender', new mongoose.Types.ObjectId(userId)] },
              '$receiver',
              '$sender',
            ],
          },
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$receiver', new mongoose.Types.ObjectId(userId)] },
                    { $eq: ['$isRead', false] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          lastMessageTime: { $first: '$createdAt' },
        },
      },
      {
        $sort: { lastMessageTime: -1 },
      },
    ]);

    // Populate user details for private conversations
    const populatedPrivate = await Promise.all(
      privateConversations.map(async (conv) => {
        const otherUser = await User.findById(conv._id).select('name email profilePicture role');
        return {
          id: conv._id.toString(),
          type: 'private',
          user: otherUser,
          lastMessage: {
            content: conv.lastMessage.content,
            createdAt: conv.lastMessage.createdAt,
            sender: conv.lastMessage.sender,
          },
          unreadCount: conv.unreadCount,
          lastMessageTime: conv.lastMessageTime,
        };
      })
    );

    // Get all group conversations
    const groups = await ThesisGroup.find({
      $or: [
        { 'members.user': userId },
        { supervisor: userId },
      ],
    })
      .select('_id name members supervisor')
      .populate('members.user', 'name')
      .populate('supervisor', 'name');

    const groupConversations = await Promise.all(
      groups.map(async (group) => {
        const lastMessage = await Message.findOne({
          conversationType: 'group',
          group: group._id,
        })
          .sort('-createdAt')
          .populate('sender', 'name email');

        const unreadCount = await Message.countDocuments({
          conversationType: 'group',
          group: group._id,
          sender: { $ne: userId },
          readBy: { $ne: userId },
        });

        return {
          id: group._id.toString(),
          type: 'group',
          name: group.name,
          memberCount: group.members.length + (group.supervisor ? 1 : 0),
          lastMessage: lastMessage
            ? {
                content: lastMessage.content,
                createdAt: lastMessage.createdAt,
                senderName: lastMessage.sender?.name,
              }
            : null,
          unreadCount,
          lastMessageTime: lastMessage?.createdAt || group.createdAt,
        };
      })
    );

    // Combine and sort all conversations by last message time
    const allConversations = [...populatedPrivate, ...groupConversations].sort(
      (a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
    );

    res.json({
      success: true,
      data: allConversations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete message
exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    // Only sender can delete
    if (message.sender.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only sender can delete messages',
      });
    }

    await message.deleteOne();

    res.json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};