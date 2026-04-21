const express = require('express');
const {
    getPublicFeatureFlags,
    getAdminFeatureFlags,
    updateFeatureFlag,
} = require('../controllers/featureFlagController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getPublicFeatureFlags);
router.get('/admin', verifyToken, requireRole('admin'), getAdminFeatureFlags);
router.put('/admin/:key', verifyToken, requireRole('admin'), updateFeatureFlag);

module.exports = router;
