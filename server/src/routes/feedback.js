const router = require('express').Router();
const { createFeedback, getFeedback, getSummary } = require('../controllers/feedbackController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, requireRole('student'), createFeedback);
router.get('/', verifyToken, getFeedback);
router.get('/summary', verifyToken, getSummary);

module.exports = router;
