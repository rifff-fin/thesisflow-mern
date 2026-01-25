const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    conversationType: {
      type: String,
      enum: ['private', 'group'],
      required: true,
    },
    // For private chats
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    // For group chats
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ThesisGroup',
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    messageType: {
      type: String,
      enum: ['text', 'file', 'system'],
      default: 'text',
    },
    // For file messages
    fileUrl: {
      type: String,
    },
    fileName: {
      type: String,
    },
    // Read status (for private messages)
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
    },
    // For group messages - track who has read
    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ group: 1, createdAt: -1 });
messageSchema.index({ conversationType: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);