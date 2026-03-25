const express = require('express');
const {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
} = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', verifyToken, logoutUser);
router.get('/me', verifyToken, getCurrentUser);

module.exports = router;
