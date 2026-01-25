const mongoose = require('mongoose');

const thesisRepositorySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    abstract: {
      type: String,
      required: true,
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ThesisGroup',
      required: true,
    },
    authors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Final thesis document
    documentUrl: {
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
      type: Number,
    },
    // Metadata
    category: {
      type: String,
      enum: ['cse', 'eee', 'mathematics', 'physics', 'economics', 'other'],
      required: true,
    },
    keywords: [String],
    semester: {
      type: String,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    grade: {
      type: String,
    },
    defenceDate: {
      type: Date,
    },
    // Statistics
    downloadCount: {
      type: Number,
      default: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    // Approval
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Text search index
thesisRepositorySchema.index({ title: 'text', abstract: 'text', keywords: 'text' });
thesisRepositorySchema.index({ category: 1, year: -1 });
thesisRepositorySchema.index({ supervisor: 1, year: -1 });
thesisRepositorySchema.index({ status: 1, year: -1 });

module.exports = mongoose.model('ThesisRepository', thesisRepositorySchema);