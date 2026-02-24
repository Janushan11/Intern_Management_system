const router = require('express').Router();
const { createEntry, myEntries, supervisorEntries, reviewEntry, applyLeave, myLeaves, updateLeave, addProgress, getProgress } = require('../controllers/diaryController');
const { verifyToken, requireRole } = require('../middleware/auth');

// Diary entries
router.post('/', verifyToken, requireRole('student'), createEntry);
router.get('/me', verifyToken, requireRole('student'), myEntries);
router.get('/supervisor', verifyToken, requireRole('supervisor'), supervisorEntries);
router.put('/:id/approve', verifyToken, requireRole('supervisor'), reviewEntry);

// Leave
router.post('/leave', verifyToken, requireRole('student'), applyLeave);
router.get('/leave/me', verifyToken, requireRole('student'), myLeaves);
router.put('/leave/:id', verifyToken, requireRole('supervisor'), updateLeave);

// Weekly progress
router.post('/progress', verifyToken, requireRole('supervisor'), addProgress);
router.get('/progress/:internId', verifyToken, requireRole('supervisor', 'admin'), getProgress);

module.exports = router;
