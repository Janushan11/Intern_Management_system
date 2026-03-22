const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
    {
        intern: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        rating: {
            type: Number,
            required: [true, 'Rating is required'],
            min: 1,
            max: 5,
        },
        content: {
            type: String,
            required: [true, 'Feedback content is required'],
            trim: true,
        },
        workEnvironment: {
            type: String,
            default: '',
            trim: true,
        },
        learningJourney: {
            type: String,
            default: '',
            trim: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema);
