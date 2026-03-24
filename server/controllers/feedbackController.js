const Feedback = require('../models/Feedback');

const getFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.find({ isPublic: true }).sort({ createdAt: -1 });
        return res.json(feedback);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load feedback' });
    }
};

const submitFeedback = async (req, res) => {
    try {
        const rating = Number(req.body.rating);
        const content = String(req.body.content || '').trim();
        const workEnvironment = String(req.body.workEnvironment || '').trim();
        const learningJourney = String(req.body.learningJourney || '').trim();

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'A rating between 1 and 5 is required' });
        }

        if (!content) {
            return res.status(400).json({ message: 'Feedback content is required' });
        }

        const feedback = await Feedback.create({
            userId: req.user._id,
            userName: req.user.name,
            role: req.user.role,
            rating,
            content,
            workEnvironment,
            learningJourney,
        });

        return res.status(201).json(feedback);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to submit feedback' });
    }
};

const deleteFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);

        if (!feedback) {
            return res.status(404).json({ message: 'Feedback entry not found' });
        }

        const isOwner = String(feedback.userId) === String(req.user._id);
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'You do not have permission to delete this feedback' });
        }

        await feedback.deleteOne();
        return res.json({ message: 'Feedback deleted successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to delete feedback' });
    }
};

module.exports = {
    getFeedback,
    submitFeedback,
    deleteFeedback,
};
