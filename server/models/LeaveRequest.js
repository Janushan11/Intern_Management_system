const mongoose = require('mongoose');

const leaveRequestSchema = new mongoose.Schema({
    internId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    supervisorEmail: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    supervisorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    reason: {
        type: String,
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
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('LeaveRequest', leaveRequestSchema);
