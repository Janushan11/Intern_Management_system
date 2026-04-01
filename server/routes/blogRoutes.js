const express = require('express');
const router = express.Router();
const {
    createBlog,
    getBlogs,
    getBlogById,
    updateBlog,
    deleteBlog,
    likeBlog,
    addComment,
} = require('../controllers/blogController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/')
    .get(getBlogs)
    .post(protect, createBlog);

router.route('/:id')
    .get(getBlogById)
    .put(protect, updateBlog)
    .delete(protect, deleteBlog);

router.post('/:id/like', protect, likeBlog);
router.post('/:id/comment', protect, addComment);

module.exports = router;
