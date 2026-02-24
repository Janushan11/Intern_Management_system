const router = require('express').Router();
const { createQuiz, getQuizzes, getQuiz, attemptQuiz, myAttempts } = require('../controllers/quizController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, getQuizzes);
router.get('/attempts/me', verifyToken, requireRole('student'), myAttempts);
router.get('/:id', verifyToken, getQuiz);
router.post('/', verifyToken, requireRole('admin'), createQuiz);
router.post('/:id/attempt', verifyToken, requireRole('student'), attemptQuiz);

module.exports = router;
