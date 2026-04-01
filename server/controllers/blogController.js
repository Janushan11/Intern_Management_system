const Blog = require('../models/Blog');
const jwt = require('jsonwebtoken');

// @desc    Create a blog post
// @route   POST /api/blogs
// @access  Private
const createBlog = async (req, res) => {
    try {
        const { title, content } = req.body;
        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required' });
        }
        const blog = await Blog.create({ author: req.user._id, title, content });
        res.status(201).json(blog);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all blogs (approved for public, or own if mine=true)
// @route   GET /api/blogs
// @access  Public/Private
const getBlogs = async (req, res) => {
    try {
        let query;
        const authHeader = req.headers.authorization;
        let user = null;
        
        if (authHeader) {
            try {
                const token = authHeader.split(' ')[1];
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                user = await User.findById(decoded.id);
            } catch (err) {
                // Ignore invalid token, treat as public
            }
        }

        if (req.query.mine === 'true' && user) {
            query = Blog.find({ author: user._id }).sort({ createdAt: -1 });
        } else if (user && user.role === 'admin') {
            query = Blog.find().sort({ createdAt: -1 });
        } else {
            query = Blog.find({ status: 'approved' }).sort({ createdAt: -1 });
        }
        const blogs = await query.populate('author', 'name');
        res.json(blogs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single blog
// @route   GET /api/blogs/:id
// @access  Public
const getBlogById = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id).populate('author', 'name');
        if (!blog) return res.status(404).json({ message: 'Blog not found' });
        res.json(blog);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update blog post
// @route   PUT /api/blogs/:id
// @access  Private
const updateBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Blog not found' });
        
        if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const { title, content, status } = req.body;
        if (title !== undefined) blog.title = title;
        if (content !== undefined) blog.content = content;
        if (status && req.user.role === 'admin') blog.status = status;
        if ((title || content) && req.user.role !== 'admin') blog.status = 'pending';

        const updated = await blog.save();
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete blog post
// @route   DELETE /api/blogs/:id
// @access  Private
const deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Blog not found' });

        if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await blog.deleteOne();
        res.json({ message: 'Blog deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Toggle like on a blog
// @route   POST /api/blogs/:id/like
// @access  Private
const likeBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Blog not found' });

        const alreadyLiked = blog.likes.includes(req.user._id);
        if (alreadyLiked) {
            blog.likes = blog.likes.filter((id) => id.toString() !== req.user._id.toString());
        } else {
            blog.likes.push(req.user._id);
        }
        await blog.save();
        res.json({ likes: blog.likes.length, liked: !alreadyLiked });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a comment
// @route   POST /api/blogs/:id/comment
// @access  Private
const addComment = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ message: 'Comment text is required' });

        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Blog not found' });

        blog.comments.push({ user: req.user._id, userName: req.user.name, text });
        await blog.save();
        const updated = await Blog.findById(req.params.id).populate('author', 'name');
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createBlog,
    getBlogs,
    getBlogById,
    updateBlog,
    deleteBlog,
    likeBlog,
    addComment,
};
