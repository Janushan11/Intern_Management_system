const express = require('express');
const router = express.Router();
const {
  saveAssessmentResult,
  getMyHistory,
} = require('../controllers/assessmentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, saveAssessmentResult);
router.get('/my-history', protect, getMyHistory);

module.exports = router;
