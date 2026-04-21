const express = require('express');
const {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    forgotPassword,
    verifyResetCode,
    resetPassword,
    testMail,
    changePassword,
} = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', verifyToken, logoutUser);
router.get('/me', verifyToken, getCurrentUser);
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-code', verifyResetCode);
router.get('/test-mail', testMail);
router.put('/reset-password', resetPassword);
router.put('/change-password', verifyToken, changePassword);

module.exports = router;
