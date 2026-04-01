const express = require('express');
const router = express.Router();
const {
  getInternships,
  getInternshipById,
  createInternship,
} = require('../controllers/internshipController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getInternships);
router.get('/:id', getInternshipById);
router.post('/', protect, createInternship); // We should ideally add an admin check here later

module.exports = router;
