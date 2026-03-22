const Feedback = require('../models/Feedback');

// @desc    Submit feedback
// @route   POST /api/feedback
// @access  Private
const submitFeedback = async (req, res) => {
    try {
        const { rating, content, workEnvironment, learningJourney } = req.body;

        if (!rating || !content) {
            return res.status(400).json({ message: 'Rating and content are required' });
        }

        const feedback = await Feedback.create({
            intern: req.user._id,
            rating,
            content,
            workEnvironment,
            learningJourney,
        });

        res.status(201).json(feedback);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get feedback (admin: all | intern: own)
// @route   GET /api/feedback
// @access  Private
const getFeedback = async (req, res) => {
    try {
        let feedbackList;
        if (req.user.role === 'admin') {
            feedbackList = await Feedback.find().populate('intern', 'name email').sort({ createdAt: -1 });
        } else {
            feedbackList = await Feedback.find({ intern: req.user._id }).sort({ createdAt: -1 });
        }
        res.json(feedbackList);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete feedback
// @route   DELETE /api/feedback/:id
// @access  Private
const deleteFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.findById(req.params.id);
        if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
        
        if (feedback.intern.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }
        
        await feedback.deleteOne();
        res.json({ message: 'Feedback deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    submitFeedback,
    getFeedback,
    deleteFeedback,
};
