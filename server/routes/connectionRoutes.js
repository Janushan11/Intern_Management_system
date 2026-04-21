const express = require('express');
const router = express.Router();
const {
    sendConnectionRequest,
    getPendingRequests,
    respondToRequest,
    getMyStatus,
    getConnectedInterns,
    deleteConnection
} = require('../controllers/connectionController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Intern routes
router.post('/request', verifyToken, requireRole('intern'), sendConnectionRequest);
router.get('/my-status', verifyToken, requireRole('intern'), getMyStatus);

// Supervisor routes
router.get('/pending', verifyToken, requireRole('supervisor'), getPendingRequests);
router.get('/', verifyToken, requireRole('supervisor'), getConnectedInterns);
router.put('/respond/:id', verifyToken, requireRole('supervisor'), respondToRequest);
router.delete('/:internId', verifyToken, requireRole('supervisor'), deleteConnection);

module.exports = router;
