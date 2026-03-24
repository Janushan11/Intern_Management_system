const express = require('express');
const { getFeedback, submitFeedback, deleteFeedback } = require('../controllers/feedbackController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getFeedback);
router.post('/', verifyToken, requireRole('intern'), submitFeedback);
router.delete('/:id', verifyToken, deleteFeedback);

module.exports = router;
