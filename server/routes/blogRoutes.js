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
const { requireFeatureFlag } = require('../middleware/featureFlagMiddleware');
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

router.get('/', requireFeatureFlag('blog_system'), attachOptionalUser, getBlogs);
router.get('/:id', requireFeatureFlag('blog_system'), attachOptionalUser, getBlogById);
router.post('/', verifyToken, requireRole('intern'), requireFeatureFlag('blog_system'), createBlog);
router.put('/:id', verifyToken, requireFeatureFlag('blog_system'), updateBlog);
router.delete('/:id', verifyToken, requireFeatureFlag('blog_system'), deleteBlog);
router.post('/:id/like', verifyToken, requireRole('intern'), requireFeatureFlag('blog_system'), likeBlog);
router.post('/:id/comment', verifyToken, requireRole('intern'), requireFeatureFlag('blog_system'), commentBlog);

module.exports = router;
