const express = require('express');
const {
    getAdminDashboard,
    getAdminUsers,
    deleteAdminUser,
    getAdminInternships,
    getAdminLogs,
    getAdminLogStats,
    approveInternship,
    rejectInternship,
} = require('../controllers/adminController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', verifyToken, requireRole('admin'), getAdminDashboard);
router.get('/users', verifyToken, requireRole('admin'), getAdminUsers);
router.delete('/users/:id', verifyToken, requireRole('admin'), deleteAdminUser);
router.get('/logs', verifyToken, requireRole('admin'), getAdminLogs);
router.get('/logs/stats', verifyToken, requireRole('admin'), getAdminLogStats);
router.get('/internships', verifyToken, requireRole('admin'), getAdminInternships);
router.put('/internships/:id/approve', verifyToken, requireRole('admin'), approveInternship);
router.put('/internships/:id/reject', verifyToken, requireRole('admin'), rejectInternship);

module.exports = router;
