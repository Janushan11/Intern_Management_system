const express = require('express');
const { getSupervisorDashboard, getSupervisors, updateOnboarding } = require('../controllers/supervisorController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', verifyToken, getSupervisors);
router.get('/dashboard', verifyToken, requireRole('supervisor'), getSupervisorDashboard);
router.put('/onboarding', verifyToken, requireRole('supervisor'), updateOnboarding);

module.exports = router;
