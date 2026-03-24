const express = require('express');
const { getSupervisorDashboard } = require('../controllers/supervisorController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', verifyToken, requireRole('supervisor'), getSupervisorDashboard);

module.exports = router;
