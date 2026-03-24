const mongoose = require('mongoose');

const internshipApplicationSchema = new mongoose.Schema(
    {
        internshipId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Internship',
            required: true,
        },
        hrId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        internId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        internName: {
            type: String,
            trim: true,
            default: '',
        },
        internEmail: {
            type: String,
            trim: true,
            default: '',
        },
        companyName: {
            type: String,
            trim: true,
            default: '',
        },
        jobTitle: {
            type: String,
            trim: true,
            default: '',
        },
        internPhone: {
            type: String,
            trim: true,
            default: '',
        },
        internshipTitle: {
            type: String,
            trim: true,
            default: '',
        },
        cvUrl: {
            type: String,
            trim: true,
            default: '',
        },
        coverLetter: {
            type: String,
            trim: true,
            default: '',
        },
        appliedAt: {
            type: Date,
            default: Date.now,
        },
        status: {
            type: String,
            enum: ['pending', 'reviewing', 'accepted', 'rejected', 'hired'],
            default: 'pending',
        },
        hrResponseMessage: {
            type: String,
            trim: true,
            default: '',
        },
        offerLetterUrl: {
            type: String,
            trim: true,
            default: '',
        },
        respondedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    },
);

internshipApplicationSchema.index({ internshipId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('InternshipApplication', internshipApplicationSchema);
