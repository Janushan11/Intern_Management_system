const mongoose = require('mongoose');

const blogCommentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        userName: {
            type: String,
            required: true,
            trim: true,
        },
        text: {
            type: String,
            required: true,
            trim: true,
        },
    },
    {
        timestamps: true,
    },
);

const blogSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        content: {
            type: String,
            required: true,
            trim: true,
        },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        status: {
            type: String,
            enum: ['approved', 'pending', 'rejected'],
            default: 'pending',
        },
        likes: {
            type: [mongoose.Schema.Types.ObjectId],
            ref: 'User',
            default: [],
        },
        comments: {
            type: [blogCommentSchema],
            default: [],
        },
    },
    {
        timestamps: true,
    },
);

blogSchema.pre('save', function enforceDefaultModeration() {
    if (this.isNew && !this.status) {
        this.status = 'pending';
    }
});

module.exports = mongoose.model('Blog', blogSchema);
