const express = require('express');
const router = express.Router();
const {
    sendConnectionRequest,
    getPendingRequests,
    respondToRequest,
    getMyStatus
} = require('../controllers/connectionController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Intern routes
router.post('/request', verifyToken, requireRole('intern'), sendConnectionRequest);
router.get('/my-status', verifyToken, requireRole('intern'), getMyStatus);

// Supervisor routes
router.get('/pending', verifyToken, requireRole('supervisor'), getPendingRequests);
router.put('/respond/:id', verifyToken, requireRole('supervisor'), respondToRequest);

module.exports = router;
