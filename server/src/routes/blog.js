const router = require('express').Router();
const { createBlog, getBlogs, getBlog, updateBlog, deleteBlog, approveBlog, likeBlog, addComment, getComments } = require('../controllers/blogController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, createBlog);
router.get('/', verifyToken, getBlogs);
router.get('/:id', verifyToken, getBlog);
router.put('/:id', verifyToken, updateBlog);
router.delete('/:id', verifyToken, deleteBlog);
router.put('/:id/approve', verifyToken, requireRole('admin'), approveBlog);
router.post('/:id/like', verifyToken, likeBlog);
router.post('/:id/comment', verifyToken, addComment);
router.get('/:id/comments', verifyToken, getComments);

module.exports = router;
