const express = require('express');
const router = express.Router();
const {
  applyForInternship,
  getMyApplications,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, applyForInternship);
router.get('/my-applications', protect, getMyApplications);

module.exports = router;
