const express = require('express');
const {
    getBlogs,
    getBlogById,
    createBlog,
    updateBlog,
    deleteBlog,
    likeBlog,
    commentBlog,
} = require('../controllers/blogController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const User = require('../models/User');

const router = express.Router();

const attachOptionalUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization || '';
        if (authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const jwt = require('jsonwebtoken');
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');
            if (user) {
                req.user = user;
            }
        }
    } catch (error) {
        req.user = null;
    }

    return next();
};

router.get('/', attachOptionalUser, getBlogs);
router.get('/:id', attachOptionalUser, getBlogById);
router.post('/', verifyToken, requireRole('intern'), createBlog);
router.put('/:id', verifyToken, updateBlog);
router.delete('/:id', verifyToken, deleteBlog);
router.post('/:id/like', verifyToken, requireRole('intern'), likeBlog);
router.post('/:id/comment', verifyToken, requireRole('intern'), commentBlog);

module.exports = router;
