const express = require('express');
const { applyForInternship, getMyApplications } = require('../controllers/applicationController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', verifyToken, requireRole('intern'), applyForInternship);
router.get('/my-applications', verifyToken, requireRole('intern'), getMyApplications);

module.exports = router;
