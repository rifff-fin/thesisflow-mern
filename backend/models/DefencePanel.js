const mongoose = require('mongoose');

const defencePanelSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ThesisGroup',
      required: true,
      unique: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    scheduledTime: {
      type: String, // e.g., "10:00 AM"
      required: true,
    },
    venue: {
      type: String,
      required: true,
    },
    duration: {
      type: Number, // in minutes
      default: 60,
    },
    // Panel members
    chairperson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    externalExaminer: {
      name: String,
      institution: String,
      email: String,
    },
    internalExaminers: [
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
    // Results
    status: {
      type: String,
      enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    overallGrade: {
      type: String,
      enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D', 'F'],
    },
    feedback: {
      chairperson: String,
      externalExaminer: String,
      internalExaminers: [String],
      supervisor: String,
    },
    recommendations: {
      type: String,
    },
    // Scores
    scores: {
      presentation: Number, // out of 20
      content: Number, // out of 30
      defense: Number, // out of 30
      documentation: Number, // out of 20
      total: Number, // out of 100
    },
    // Certificate
    certificateGenerated: {
      type: Boolean,
      default: false,
    },
    certificateUrl: {
      type: String,
    },
    certificateId: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
// Note: group and certificateId already have unique indexes from field definitions
defencePanelSchema.index({ scheduledDate: 1, status: 1 });
defencePanelSchema.index({ chairperson: 1 });

module.exports = mongoose.model('DefencePanel', defencePanelSchema);