const Assessment = require('../models/Assessment');

const sanitizeTagStats = (value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return {};
    }

    return Object.entries(value).reduce((acc, [tag, stats]) => {
        const key = String(tag || '').trim();
        if (!key) {
            return acc;
        }

        acc[key] = {
            correct: Number(stats?.correct || 0),
            incorrect: Number(stats?.incorrect || 0),
        };

        return acc;
    }, {});
};

const saveAssessmentResult = async (req, res) => {
    try {
        const role = String(req.body.role || '').trim();
        const score = Number(req.body.score);
        const totalQuestions = Number(req.body.totalQuestions);
        const points = Number(req.body.points || 0);
        const tagStats = sanitizeTagStats(req.body.tagStats);

        if (!role) {
            return res.status(400).json({ message: 'Assessment role is required' });
        }

        if (!Number.isFinite(score) || !Number.isFinite(totalQuestions) || totalQuestions <= 0) {
            return res.status(400).json({ message: 'Assessment score data is invalid' });
        }

        const assessment = await Assessment.create({
            userId: req.user._id,
            role,
            score,
            totalQuestions,
            points: Number.isFinite(points) ? points : 0,
            tagStats,
        });

        return res.status(201).json(assessment);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to save assessment result', error: error.message });
    }
};

const getMyAssessmentHistory = async (req, res) => {
    try {
        const assessments = await Assessment.find({ userId: req.user._id }).sort({ createdAt: -1 });
        return res.status(200).json(assessments);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load assessment history', error: error.message });
    }
};

module.exports = {
    saveAssessmentResult,
    getMyAssessmentHistory,
};
