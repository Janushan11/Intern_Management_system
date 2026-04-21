const express = require('express');
const {
    getInternships,
    getInternshipById,
    createInternship,
    getCommentsByInternshipId,
    addCommentToInternship,
} = require('../controllers/internshipController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const { requireFeatureFlag } = require('../middleware/featureFlagMiddleware');

const router = express.Router();

router.get('/', requireFeatureFlag('internship_posting'), getInternships);
router.get('/:id', requireFeatureFlag('internship_posting'), getInternshipById);
router.get('/:id/comments', requireFeatureFlag('internship_posting'), getCommentsByInternshipId);
router.post('/:id/comments', verifyToken, requireFeatureFlag('internship_posting'), addCommentToInternship);

// HR and admin can publish internships if this endpoint is used elsewhere.
router.post('/', verifyToken, requireRole('admin', 'hr'), requireFeatureFlag('internship_posting'), createInternship);

module.exports = router;
