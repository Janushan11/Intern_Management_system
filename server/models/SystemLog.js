const mongoose = require('mongoose');

const systemLogSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        userName: {
            type: String,
            trim: true,
            default: 'Unknown User',
        },
        userRole: {
            type: String,
            trim: true,
            default: 'guest',
        },
        action: {
            type: String,
            required: true,
            trim: true,
            uppercase: true,
        },
        module: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        targetType: {
            type: String,
            trim: true,
            default: '',
        },
        targetId: {
            type: String,
            trim: true,
            default: '',
        },
        targetLabel: {
            type: String,
            trim: true,
            default: '',
        },
        status: {
            type: String,
            trim: true,
            default: 'success',
        },
        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        ipAddress: {
            type: String,
            trim: true,
            default: '',
        },
        userAgent: {
            type: String,
            trim: true,
            default: '',
        },
    },
    {
        timestamps: true,
    },
);

systemLogSchema.index({ createdAt: -1 });
systemLogSchema.index({ module: 1, action: 1, createdAt: -1 });
systemLogSchema.index({ userRole: 1, createdAt: -1 });
systemLogSchema.index({ userName: 1, createdAt: -1 });

module.exports = mongoose.model('SystemLog', systemLogSchema);
