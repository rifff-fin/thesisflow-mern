const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    supervisors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    maxLimit: {
      type: Number,
      default: 10, // Maximum supervisors a student can wishlist
    },
  },
  {
    timestamps: true,
  }
);

// Ensure one wishlist per student
wishlistSchema.index({ student: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);