const mongoose = require('mongoose');

const thesisRequestSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['supervisor_request', 'group_join_request'],
      required: true,
    },
    // For supervisor requests
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ThesisGroup',
    },
    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    // For group join requests
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    message: {
      type: String,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    respondedAt: {
      type: Date,
    },
    responseMessage: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
thesisRequestSchema.index({ supervisor: 1, status: 1 });
thesisRequestSchema.index({ receiver: 1, status: 1 });
thesisRequestSchema.index({ group: 1, status: 1 });

module.exports = mongoose.model('ThesisRequest', thesisRequestSchema);