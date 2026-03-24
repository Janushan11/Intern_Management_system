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

const router = express.Router();

router.use(verifyToken, requireRole('hr'));

router.get('/dashboard', getHrDashboard);
router.get('/posts', getHrPosts);
router.post('/posts', createHrPost);
router.put('/posts/:id', updateHrPost);
router.delete('/posts/:id', deleteHrPost);
router.get('/applications', getHrApplications);
router.put('/applications/:id/respond', respondToApplication);

module.exports = router;
