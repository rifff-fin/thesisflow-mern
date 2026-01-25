const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    type: {
      type: String,
      enum: [
        'new_message',
        'group_invitation',
        'supervisor_request',
        'meeting_request',
        'meeting_scheduled',
        'meeting_accepted',
        'meeting_rejected',
        'document_reviewed',
        'document_approved',
        'document_rejected',
        'announcement',
        'defence_scheduled',
        'defence_completed',
        'certificate_ready',
        'request_accepted',
        'request_rejected',
        'task_assigned',
        'task_completed',
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    link: {
      type: String, // URL to navigate when clicked
    },
    relatedId: {
      type: mongoose.Schema.Types.ObjectId, // ID of related document (message, group, meeting, etc.)
    },
    relatedModel: {
      type: String, // Model name of related document
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ type: 1, recipient: 1 });

module.exports = mongoose.model('Notification', notificationSchema);