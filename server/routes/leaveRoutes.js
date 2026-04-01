const express = require('express');
const router = express.Router();
const {
    submitLeaveRequest,
    getMyLeaveRequests,
    getPendingLeaveRequests,
    respondToLeaveRequest
} = require('../controllers/leaveController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Intern routes
router.post('/request', verifyToken, requireRole('intern'), submitLeaveRequest);
router.get('/my-requests', verifyToken, requireRole('intern'), getMyLeaveRequests);

// Supervisor routes
router.get('/pending', verifyToken, requireRole('supervisor'), getPendingLeaveRequests);
router.put('/respond/:id', verifyToken, requireRole('supervisor'), respondToLeaveRequest);

module.exports = router;
