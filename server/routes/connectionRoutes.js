const express = require('express');
const router = express.Router();
const { 
  createRequest, 
  getPendingRequests, 
  respondToRequest, 
  getMyStatus 
} = require('../controllers/connectionController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createRequest);
router.get('/pending', protect, getPendingRequests);
router.put('/:id', protect, respondToRequest);
router.get('/my-status', protect, getMyStatus);

module.exports = router;
