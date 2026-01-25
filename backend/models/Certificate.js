const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
  {
    certificateId: {
      type: String,
      required: true,
      unique: true,
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ThesisGroup',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    thesisTitle: {
      type: String,
      required: true,
    },
    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    defencePanel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DefencePanel',
      required: false,
    },
    grade: {
      type: String,
      required: true,
    },
    defenceDate: {
      type: Date,
      required: true,
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    // Certificate file
    certificateUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
    // QR Code for verification
    qrCodeUrl: {
      type: String,
      required: true,
    },
    qrCodePublicId: {
      type: String,
      required: true,
    },
    // Verification
    verificationUrl: {
      type: String,
      required: true,
    },
    isValid: {
      type: Boolean,
      default: true,
    },
    revokedAt: {
      type: Date,
    },
    revokedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    revokeReason: {
      type: String,
    },
    // Metadata
    semester: {
      type: String,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    department: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
// Note: certificateId already has unique index from field definition
certificateSchema.index({ student: 1, group: 1 });
certificateSchema.index({ isValid: 1, year: -1 });

module.exports = mongoose.model('Certificate', certificateSchema);