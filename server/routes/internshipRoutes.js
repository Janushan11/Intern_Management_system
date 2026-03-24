const express = require('express');
const {
    getInternships,
    getInternshipById,
    createInternship,
    getCommentsByInternshipId,
    addCommentToInternship,
} = require('../controllers/internshipController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getInternships);
router.get('/:id', getInternshipById);
router.get('/:id/comments', getCommentsByInternshipId);
router.post('/:id/comments', verifyToken, addCommentToInternship);

// HR and admin can publish internships if this endpoint is used elsewhere.
router.post('/', verifyToken, requireRole('admin', 'hr'), createInternship);

module.exports = router;
