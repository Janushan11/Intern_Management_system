const Assessment = require('../models/Assessment');
const { logActivity } = require('../utils/logActivity');
const { generateAssessmentInsights } = require('../utils/aiAssessmentAssistant');
const { generateRoleQuiz } = require('../utils/aiQuizGenerator');

const ROLE_LABELS = {
    cyber: 'Cyber Security Analyst',
    software: 'Backend Developer',
    ai: 'AI/ML Engineer',
    web: 'Frontend Developer',
    data: 'Data Analyst',
};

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

        await logActivity(req, {
            user: req.user,
            action: 'SUBMIT_ASSESSMENT',
            module: 'assessments',
            description: `${req.user.name} submitted a ${role} assessment result.`,
            targetType: 'assessment',
            targetId: assessment._id,
            targetLabel: `${score}/${totalQuestions}`,
            status: 'success',
            metadata: {
                score,
                totalQuestions,
                points,
            },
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

const getAiRecommendations = async (req, res) => {
    try {
        const role = String(req.body.role || '').trim();
        const scorePercent = Number(req.body.scorePercent);
        const weakTags = Array.isArray(req.body.weakTags) ? req.body.weakTags : [];
        const strongTags = Array.isArray(req.body.strongTags) ? req.body.strongTags : [];

        if (!role) {
            return res.status(400).json({ message: 'Assessment role is required' });
        }

        if (!Number.isFinite(scorePercent) || scorePercent < 0 || scorePercent > 100) {
            return res.status(400).json({ message: 'scorePercent must be a number from 0 to 100' });
        }

        const aiResult = await generateAssessmentInsights({
            roleLabel: ROLE_LABELS[role] || role,
            scorePercent,
            weakTags,
            strongTags,
        });

        return res.status(200).json(aiResult);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to generate AI recommendations', error: error.message });
    }
};

const generateQuizByRole = async (req, res) => {
    try {
        const role = String(req.body.role || '').trim();
        const difficulty = String(req.body.difficulty || 'easy').trim();
        const count = Number(req.body.count || 10);
        const seed = String(req.body.seed || '').trim();
        const avoidQuestions = Array.isArray(req.body.avoidQuestions)
            ? req.body.avoidQuestions
            : [];

        if (!role || !ROLE_LABELS[role]) {
            return res.status(400).json({ message: 'Valid assessment role is required' });
        }

        const quiz = await generateRoleQuiz({
            role,
            difficulty,
            count,
            seed: seed || `${Date.now()}-${req.user?._id || 'anon'}`,
            avoidQuestions,
        });

        return res.status(200).json({
            role,
            difficulty,
            count: quiz.questions.length,
            source: quiz.source,
            questions: quiz.questions,
        });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to generate role quiz', error: error.message });
    }
};

module.exports = {
    saveAssessmentResult,
    getMyAssessmentHistory,
    getAiRecommendations,
    generateQuizByRole,
};
