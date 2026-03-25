const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema(
    {
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        hrId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        createdByRole: {
            type: String,
            trim: true,
            default: 'hr',
        },
        jobTitle: {
            type: String,
            trim: true,
            default: '',
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        companyName: {
            type: String,
            required: true,
            trim: true,
        },
        stipend: {
            type: String,
            trim: true,
            default: '',
        },
        location: {
            type: String,
            trim: true,
            default: '',
        },
        type: {
            type: String,
            trim: true,
            default: 'Full-time',
        },
        category: {
            type: String,
            trim: true,
            default: 'Internship Opportunity',
        },
        internshipType: {
            type: String,
            trim: true,
            default: '',
        },
        description: {
            type: String,
            trim: true,
            default: '',
        },
        requirements: {
            type: [String],
            default: [],
        },
        responsibilities: {
            type: [String],
            default: [],
        },
        deadline: {
            type: Date,
            default: null,
        },
        applicationDeadline: {
            type: Date,
            default: null,
        },
        duration: {
            type: String,
            trim: true,
            default: '',
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        approvedAt: {
            type: Date,
            default: null,
        },
        rejectedAt: {
            type: Date,
            default: null,
        },
        rejectionReason: {
            type: String,
            trim: true,
            default: '',
        },
        image: {
            type: String,
            trim: true,
            default: '',
        },
        companyOverview: {
            type: String,
            trim: true,
            default: '',
        },
        skills: {
            type: [String],
            default: [],
        },
        applicationCount: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('Internship', internshipSchema);
