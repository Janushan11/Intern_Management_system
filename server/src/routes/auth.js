const router = require('express').Router();
const { register, login, getMe, registerValidation, loginValidation } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.get('/me', verifyToken, getMe);

module.exports = router;
