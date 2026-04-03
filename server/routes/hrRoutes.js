const express = require('express');
const {
    getHrDashboard,
    getHrPosts,
    createHrPost,
    updateHrPost,
    deleteHrPost,
    getHrApplications,
    respondToApplication,
} = require('../controllers/hrController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const { requireFeatureFlag } = require('../middleware/featureFlagMiddleware');

const router = express.Router();

router.use(verifyToken, requireRole('hr'));

router.get('/dashboard', getHrDashboard);
router.get('/posts', getHrPosts);
router.post('/posts', requireFeatureFlag('internship_posting'), createHrPost);
router.put('/posts/:id', requireFeatureFlag('internship_posting'), updateHrPost);
router.delete('/posts/:id', requireFeatureFlag('internship_posting'), deleteHrPost);
router.get('/applications', getHrApplications);
router.put('/applications/:id/respond', respondToApplication);

module.exports = router;
