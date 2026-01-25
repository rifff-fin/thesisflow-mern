const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ThesisGroup',
      required: true,
    },
    type: {
      type: String,
      enum: ['proposal', 'mid_report', 'final_report', 'other'],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Cloudinary file info
    fileUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number, // in bytes
    },
    version: {
      type: Number,
      default: 1,
    },
    // Review and approval
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'approved', 'rejected', 'revision_required'],
      default: 'submitted',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    comments: [
      {
        author: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        text: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    grade: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
documentSchema.index({ group: 1, type: 1 });
documentSchema.index({ uploadedBy: 1 });
documentSchema.index({ status: 1 });

module.exports = mongoose.model('Document', documentSchema);