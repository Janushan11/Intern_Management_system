const mongoose = require('mongoose');

const adminQrSessionSchema = new mongoose.Schema(
    {
        sessionToken: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        approveToken: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'consumed', 'expired'],
            default: 'pending',
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        approvedAt: Date,
        consumedAt: Date,
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('AdminQrSession', adminQrSessionSchema);
