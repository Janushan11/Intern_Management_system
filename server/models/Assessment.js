const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        role: {
            type: String,
            required: true,
            trim: true,
            enum: ['cyber', 'software', 'ai', 'web', 'data'],
        },
        score: {
            type: Number,
            required: true,
            min: 0,
        },
        totalQuestions: {
            type: Number,
            required: true,
            min: 1,
        },
        points: {
            type: Number,
            default: 0,
            min: 0,
        },
        tagStats: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('Assessment', assessmentSchema);
