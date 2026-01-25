const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Meeting title is required'],
    },
    description: {
      type: String,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['one_on_one', 'group'],
      required: true,
    },
    // For one-on-one meetings
    participant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    // For group meetings
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ThesisGroup',
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    scheduledDate: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number, // in minutes
      default: 60,
    },
    location: {
      type: String, // Room number or online meeting link
    },
    meetingLink: {
      type: String, // For online meetings
    },
    status: {
      type: String,
      enum: ['pending', 'scheduled', 'completed', 'cancelled', 'rescheduled', 'rejected'],
      default: 'scheduled',
    },
    isRequest: {
      type: Boolean,
      default: false,
    },
    requestMessage: {
      type: String,
    },
    responseMessage: {
      type: String,
    },
    agenda: {
      type: String,
    },
    notes: {
      type: String,
    },
    // Attendance tracking
    attendees: [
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

// Indexes
meetingSchema.index({ organizer: 1, scheduledDate: 1 });
meetingSchema.index({ group: 1, scheduledDate: 1 });
meetingSchema.index({ participant: 1, scheduledDate: 1 });
meetingSchema.index({ status: 1 });

module.exports = mongoose.model('Meeting', meetingSchema);