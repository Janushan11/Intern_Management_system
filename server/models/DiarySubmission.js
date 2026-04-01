const mongoose = require('mongoose');

const diarySubmissionSchema = new mongoose.Schema(
  {
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    internName: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['development', 'testing', 'documentation', 'research', 'meeting', 'design', 'other'],
    },
    otherDescription: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      required: true,
    },
    hoursWorked: {
      type: Number,
      default: 8,
    },
    files: [
      {
        name: { type: String, required: true },
        path: { type: String, default: '' },
        size: { type: String, default: '' },
        data: { type: String, default: '' },
        type: { type: String, default: '' },
      }
    ],
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    supervisorFeedback: {
      type: String,
      default: '',
    },
    submittedDate: {
      type: Date,
      default: Date.now,
    },
    reviewedDate: {
      type: Date,
    },
    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

// Index to ensure one submission per day per intern
diarySubmissionSchema.index({ intern: 1, submittedDate: 1 }, { 
  partialFilterExpression: { 
    submittedDate: { $gte: new Date(new Date().setHours(0,0,0,0)) } 
  }
});

module.exports = mongoose.model('DiarySubmission', diarySubmissionSchema);
