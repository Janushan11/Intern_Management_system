const express = require('express');
const {
    getMyProfile,
    updateMyProfile,
    uploadProfilePhoto,
    uploadCvDocument,
} = require('../controllers/profileController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken);

router.get('/me', getMyProfile);
router.put('/me', updateMyProfile);
router.post('/upload-photo', uploadProfilePhoto);
router.post('/upload-cv', uploadCvDocument);

module.exports = router;
