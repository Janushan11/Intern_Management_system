const express = require('express');
const router = express.Router();
const { 
  createRequest, 
  getPendingRequests, 
  respondToRequest, 
  getMyStatus,
  deleteMyRequest,
  updateMyRequest 
} = require('../controllers/connectionController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createRequest);
router.get('/pending', protect, getPendingRequests);
router.put('/:id/respond', protect, respondToRequest); // For supervisor responses
router.put('/:id', protect, updateMyRequest); // For connection updates
router.get('/my-status', protect, getMyStatus);
router.delete('/my-request', protect, deleteMyRequest);

module.exports = router;
