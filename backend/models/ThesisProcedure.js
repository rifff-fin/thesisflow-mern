const mongoose = require('mongoose');

const thesisProcedureSchema = new mongoose.Schema(
  {
    step: {
      type: Number,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: [true, 'Step title is required'],
    },
    description: {
      type: String,
      required: true,
    },
    requirements: [String],
    forms: [
      {
        name: String,
        description: String,
        fileUrl: String,
        publicId: String,
      },
    ],
    deadline: {
      type: String, // e.g., "Week 2", "Before Mid-term", etc.
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for ordering
thesisProcedureSchema.index({ order: 1 });
thesisProcedureSchema.index({ isActive: 1, order: 1 });

module.exports = mongoose.model('ThesisProcedure', thesisProcedureSchema);