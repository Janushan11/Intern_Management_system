const express = require('express');
const router = express.Router();
const {
    submitDiaryEntry,
    getTodayStatus,
    getMySubmissions,
    getPendingSubmissions,
    respondToDiaryEntry
} = require('../controllers/diaryController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Intern routes
router.post('/submit', verifyToken, requireRole('intern'), submitDiaryEntry);
router.get('/today-status', verifyToken, requireRole('intern'), getTodayStatus);
router.get('/my-submissions', verifyToken, requireRole('intern'), getMySubmissions);

// Supervisor routes
router.get('/pending', verifyToken, requireRole('supervisor'), getPendingSubmissions);
router.put('/respond/:id', verifyToken, requireRole('supervisor'), respondToDiaryEntry);

module.exports = router;
