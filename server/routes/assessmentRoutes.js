const express = require('express');
const {
	saveAssessmentResult,
	getMyAssessmentHistory,
	getAiRecommendations,
} = require('../controllers/assessmentController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', verifyToken, requireRole('intern'), saveAssessmentResult);
router.get('/my-history', verifyToken, requireRole('intern'), getMyAssessmentHistory);
router.post('/ai-recommendations', verifyToken, requireRole('intern'), getAiRecommendations);

module.exports = router;
