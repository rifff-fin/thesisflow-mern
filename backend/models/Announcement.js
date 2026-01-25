const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
    },
    type: {
      type: String,
      enum: ['general', 'deadline', 'event', 'important', 'maintenance'],
      default: 'general',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    targetAudience: {
      type: [String],
      enum: ['all', 'student', 'supervisor', 'coordinator'],
      default: ['all'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    expiryDate: {
      type: Date,
    },
    attachments: [
      {
        fileName: String,
        fileUrl: String,
        publicId: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
announcementSchema.index({ createdBy: 1, createdAt: -1 });
announcementSchema.index({ type: 1, priority: 1 });
announcementSchema.index({ isPinned: 1, createdAt: -1 });

module.exports = mongoose.model('Announcement', announcementSchema);