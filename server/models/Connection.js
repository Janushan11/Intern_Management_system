const mongoose = require('mongoose');

const connectionSchema = new mongoose.Schema({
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
        ref: 'User',
        default: null // Will be populated once supervisor accepts
    },
    hiredCompanyId: {
        type: String,
        trim: true,
        default: ''
    },
    supervisorCompanyId: {
        type: String,
        trim: true,
        default: ''
    },
    idNumber: {
        type: String,
        trim: true,
        default: ''
    },
    department: {
        type: String,
        trim: true,
        default: ''
    },
    message: {
        type: String,
        trim: true,
        default: ''
    },
    rejectionMessage: {
        type: String,
        trim: true,
        default: ''
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'declined'],
        default: 'pending'
    },
    requestedAt: {
        type: Date,
        default: Date.now
    },
    respondedAt: {
        type: Date
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Connection', connectionSchema);
