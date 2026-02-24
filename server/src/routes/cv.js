const router = require('express').Router();
const { upsertCV, getMyCV, getCVById } = require('../controllers/cvController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, requireRole('student'), upsertCV);
router.get('/me', verifyToken, requireRole('student'), getMyCV);
router.get('/:id', verifyToken, requireRole('admin'), getCVById);

module.exports = router;
