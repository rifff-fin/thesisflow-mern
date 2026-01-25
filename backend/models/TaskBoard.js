const mongoose = require('mongoose');

const taskBoardSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ThesisGroup',
      required: true,
    },
    columns: [
      {
        name: {
          type: String,
          required: true,
          default: 'To Do',
        },
        order: {
          type: Number,
          required: true,
        },
        tasks: [
          {
            title: {
              type: String,
              required: true,
            },
            description: {
              type: String,
            },
            assignedTo: {
              type: mongoose.Schema.Types.ObjectId,
              ref: 'User',
            },
            createdBy: {
              type: mongoose.Schema.Types.ObjectId,
              ref: 'User',
              required: true,
            },
            priority: {
              type: String,
              enum: ['low', 'medium', 'high', 'urgent'],
              default: 'medium',
            },
            dueDate: {
              type: Date,
            },
            status: {
              type: String,
              enum: ['pending', 'in_progress', 'completed'],
              default: 'pending',
            },
            labels: [String],
            order: {
              type: Number,
              required: true,
            },
            createdAt: {
              type: Date,
              default: Date.now,
            },
            updatedAt: {
              type: Date,
              default: Date.now,
            },
          },
        ],
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Default columns setup
taskBoardSchema.pre('save', function (next) {
  if (this.isNew && this.columns.length === 0) {
    this.columns = [
      { name: 'To Do', order: 0, tasks: [] },
      { name: 'In Progress', order: 1, tasks: [] },
      { name: 'Review', order: 2, tasks: [] },
      { name: 'Done', order: 3, tasks: [] },
    ];
  }
  next();
});

// Index
taskBoardSchema.index({ group: 1 }, { unique: true });

module.exports = mongoose.model('TaskBoard', taskBoardSchema);