const express = require('express');
const {
	saveAssessmentResult,
	getMyAssessmentHistory,
	getAiRecommendations,
	generateQuizByRole,
} = require('../controllers/assessmentController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', verifyToken, requireRole('intern'), saveAssessmentResult);
router.get('/my-history', verifyToken, requireRole('intern'), getMyAssessmentHistory);
router.post('/ai-recommendations', verifyToken, requireRole('intern'), getAiRecommendations);
router.post('/generate-quiz', verifyToken, requireRole('intern'), generateQuizByRole);

module.exports = router;
