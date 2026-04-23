const Feedback = require('../models/Feedback');
const { logActivity } = require('../utils/logActivity');

const getFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.find({ isPublic: true })
            .sort({ createdAt: -1 })
            .populate('userId', 'profilePicture');
        const result = feedback.map((fb) => {
            const obj = fb.toObject();
            obj.userAvatar = fb.userId?.profilePicture || '';
            obj.userId = obj.userId?._id ?? obj.userId;
            return obj;
        });
        return res.json(result);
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

        await logActivity(req, {
            user: req.user,
            action: 'SUBMIT_FEEDBACK',
            module: 'feedback',
            description: `${req.user.name} submitted platform feedback.`,
            targetType: 'feedback',
            targetId: feedback._id,
            targetLabel: `Rating ${feedback.rating}`,
            status: 'success',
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
        await logActivity(req, {
            user: req.user,
            action: 'DELETE_FEEDBACK',
            module: 'feedback',
            description: `${req.user.name} deleted a feedback entry.`,
            targetType: 'feedback',
            targetId: feedback._id,
            targetLabel: `Rating ${feedback.rating}`,
            status: 'success',
        });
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
