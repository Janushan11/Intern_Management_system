const express = require('express');
const router = express.Router();
const {
    submitDiaryEntry,
    getTodayStatus,
    getMySubmissions,
    getPendingSubmissions,
    respondToDiaryEntry,
    getInternAttendance,
    getInternSubmissions,
    upload
} = require('../controllers/diaryController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Intern routes
router.post('/submit', verifyToken, requireRole('intern'), 
    (req, res, next) => {
      upload.array('files', 5)(req, res, (err) => {
        if (err) {
          console.error('Multer error:', err);
          return res.status(400).json({ message: err.message });
        }
        next();
      });
    }, 
    submitDiaryEntry
);
router.get('/today-status', verifyToken, requireRole('intern'), getTodayStatus);
router.get('/my-submissions', verifyToken, requireRole('intern'), getMySubmissions);

// Supervisor routes
router.get('/pending', verifyToken, requireRole('supervisor'), getPendingSubmissions);
router.put('/respond/:id', verifyToken, requireRole('supervisor'), respondToDiaryEntry);
router.get('/attendance/:internId', verifyToken, requireRole('supervisor'), getInternAttendance);
router.get('/intern/:internId', verifyToken, requireRole('supervisor'), getInternSubmissions);

module.exports = router;
