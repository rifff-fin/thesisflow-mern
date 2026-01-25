const mongoose = require('mongoose');

const thesisGroupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
    },
    topic: {
      type: String,
      required: [true, 'Thesis topic is required'],
    },
    topicStatus: {
      type: String,
      enum: ['interested_field', 'exploring', 'finalized'],
      default: 'interested_field',
    },
    description: {
      type: String,
      maxlength: 1000,
    },
    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // Can be null until supervisor accepts or coordinator assigns
    },
    coordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // Coordinator can be assigned to all groups
    },
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        role: {
          type: String,
          enum: ['leader', 'writer', 'analyst', 'coder', 'researcher', 'member'],
          default: 'member',
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    status: {
      type: String,
      enum: ['forming', 'active', 'completed', 'inactive'],
      default: 'forming',
    },
    semester: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ['cse', 'eee', 'mathematics', 'physics', 'economics', 'other'],
    },
    // Document submission status
    proposalSubmitted: {
      type: Boolean,
      default: false,
    },
    midReportSubmitted: {
      type: Boolean,
      default: false,
    },
    finalReportSubmitted: {
      type: Boolean,
      default: false,
    },
    // Approval status
    proposalApproved: {
      type: Boolean,
      default: false,
    },
    midReportApproved: {
      type: Boolean,
      default: false,
    },
    finalReportApproved: {
      type: Boolean,
      default: false,
    },
    // Defence info
    defenceScheduled: {
      type: Boolean,
      default: false,
    },
    defenceDate: {
      type: Date,
    },
    defencePanel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DefencePanel',
    },
    defenceFeedback: {
      type: String,
    },
    grade: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for searching
thesisGroupSchema.index({ topic: 'text', name: 'text' });
thesisGroupSchema.index({ supervisor: 1, status: 1 });
thesisGroupSchema.index({ semester: 1, category: 1 });

module.exports = mongoose.model('ThesisGroup', thesisGroupSchema);