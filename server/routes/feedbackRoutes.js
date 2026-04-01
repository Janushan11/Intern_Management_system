const express = require('express');
const router = express.Router();
const { submitFeedback, getFeedback, deleteFeedback } = require('../controllers/feedbackController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, adminOnly, getFeedback)
    .post(protect, submitFeedback);

router.delete('/:id', protect, adminOnly, deleteFeedback);

module.exports = router;
