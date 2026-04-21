const mongoose = require('mongoose');

const diarySubmissionSchema = new mongoose.Schema({
    internId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    supervisorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['development', 'testing', 'documentation', 'research', 'meeting', 'design', 'other']
    },
    description: {
        type: String,
        required: true,
        maxlength: 1000
    },
    otherDescription: {
        type: String,
        maxlength: 30
    },
    hoursWorked: {
        type: Number,
        default: 8
    },
    submittedDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    supervisorFeedback: {
        type: String,
        default: ''
    },
    files: [{
        name: { type: String },
        size: { type: String },
        type: { type: String },
        data: { type: String } // Stores file path like /uploads/filename.jpg
    }]
}, { 
    timestamps: true 
});

// To ensure an intern can only submit one diary entry per day
diarySubmissionSchema.index({ internId: 1, submittedDate: 1 }, { unique: true });

module.exports = mongoose.model('DiarySubmission', diarySubmissionSchema);
