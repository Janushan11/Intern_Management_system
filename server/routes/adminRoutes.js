const express = require('express');
const { getAdminDashboard } = require('../controllers/adminController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', verifyToken, requireRole('admin'), getAdminDashboard);

module.exports = router;
