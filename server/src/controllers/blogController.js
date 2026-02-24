const Blog = require('../models/Blog');
const Comment = require('../models/Comment');

// POST /api/blog
const createBlog = async (req, res) => {
  try {
    const blog = await Blog.create({ ...req.body, author: req.user._id });
    res.status(201).json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/blog
const getBlogs = async (req, res) => {
  try {
    const filter = req.user && req.user.role === 'admin' ? {} : { isApproved: true };
    const blogs = await Blog.find(filter)
      .populate('author', 'name role')
      .sort({ createdAt: -1 });
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/blog/:id
const getBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('author', 'name role');
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/blog/:id
const updateBlog = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, author: req.user._id };
    const blog = await Blog.findOneAndUpdate(query, req.body, { new: true });
    if (!blog) return res.status(404).json({ message: 'Blog not found or not authorized' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/blog/:id
const deleteBlog = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, author: req.user._id };
    const blog = await Blog.findOneAndDelete(query);
    if (!blog) return res.status(404).json({ message: 'Blog not found or not authorized' });
    await Comment.deleteMany({ blog: req.params.id });
    res.json({ message: 'Blog deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/blog/:id/approve
const approveBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/blog/:id/like
const likeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    const idx = blog.likes.indexOf(req.user._id);
    if (idx === -1) {
      blog.likes.push(req.user._id);
    } else {
      blog.likes.splice(idx, 1);
    }
    await blog.save();
    res.json({ likes: blog.likes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/blog/:id/comment
const addComment = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    const comment = await Comment.create({ blog: req.params.id, author: req.user._id, content: req.body.content });
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/blog/:id/comments
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ blog: req.params.id })
      .populate('author', 'name role')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createBlog, getBlogs, getBlog, updateBlog, deleteBlog, approveBlog, likeBlog, addComment, getComments };
