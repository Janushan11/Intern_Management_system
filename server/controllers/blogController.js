const Blog = require('../models/Blog');
const mongoose = require('mongoose');
const { logActivity } = require('../utils/logActivity');

const populateAuthor = {
    path: 'author',
    select: 'name role profilePicture',
};

const populateComments = {
    path: 'comments.userId',
    select: 'name role profilePicture',
};

const getBlogs = async (req, res) => {
    try {
        const mine = req.query.mine === 'true';
        const scope = String(req.query.scope || '').trim();

        if (mine) {
            if (!req.user) {
                return res.status(401).json({ message: 'Authentication is required' });
            }

            const myBlogs = await Blog.find({ author: req.user._id }).populate(populateAuthor).sort({ createdAt: -1 });
            return res.json(myBlogs);
        }

        if (scope === 'all') {
            if (!req.user || req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Admin access is required' });
            }

            const allBlogs = await Blog.find({}).populate(populateAuthor).sort({ createdAt: -1 });
            return res.json(allBlogs);
        }

        const blogs = await Blog.find({ status: 'approved' }).populate(populateAuthor).sort({ createdAt: -1 });
        return res.json(blogs);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load blog posts' });
    }
};

const getBlogById = async (req, res) => {
    try {
        const { id } = req.params;

        console.log('getBlogById params:', req.params);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid blog post id' });
        }

        const blog = await Blog.findById(id).populate(populateAuthor).populate(populateComments);

        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        const canViewUnapproved =
            req.user && (String(blog.author?._id || blog.author) === String(req.user._id) || req.user.role === 'admin');

        if (blog.status !== 'approved' && !canViewUnapproved) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        return res.json(blog);
    } catch (error) {
        console.error('getBlogById failed:', error);
        return res.status(500).json({ message: 'Failed to load blog post', error: error.message });
    }
};

const createBlog = async (req, res) => {
    try {
        console.log('createBlog request:', {
            hasUser: Boolean(req.user),
            userId: req.user?._id ? String(req.user._id) : null,
            role: req.user?.role || null,
            bodyKeys: Object.keys(req.body || {}),
            titlePreview: String(req.body?.title || '').slice(0, 40),
            contentLength: String(req.body?.content || '').length,
        });

        const title = String(req.body.title || '').trim();
        const content = String(req.body.content || '').trim();

        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required' });
        }

        const blog = await Blog.create({
            title,
            content,
            author: req.user._id,
            status: 'pending',
        });

        await logActivity(req, {
            user: req.user,
            action: 'CREATE_BLOG',
            module: 'blogs',
            description: `${req.user.name} created blog "${title}" and submitted it for moderation.`,
            targetType: 'blog',
            targetId: blog._id,
            targetLabel: title,
            status: 'success',
        });

        const populated = await Blog.findById(blog._id).populate(populateAuthor).populate(populateComments);
        return res.status(201).json(populated);
    } catch (error) {
        console.error('createBlog failed:', error);
        return res.status(500).json({ message: 'Failed to create blog post', error: error.message });
    }
};

const updateBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        const isOwner = String(blog.author) === String(req.user._id);
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'You do not have permission to edit this blog post' });
        }

        blog.title = String(req.body.title || blog.title).trim();
        blog.content = String(req.body.content || blog.content).trim();
        const previousStatus = blog.status;

        if (isAdmin && req.body.status) {
            const nextStatus = String(req.body.status).trim();
            if (['approved', 'pending', 'rejected'].includes(nextStatus)) {
                blog.status = nextStatus;
            }
        }

        await blog.save();

        if (isAdmin && previousStatus !== blog.status) {
            await logActivity(req, {
                user: req.user,
                action: blog.status === 'approved' ? 'APPROVE_BLOG' : blog.status === 'rejected' ? 'REJECT_BLOG' : 'UPDATE_BLOG_STATUS',
                module: 'blogs',
                description: `${req.user.name} changed blog "${blog.title}" status to ${blog.status}.`,
                targetType: 'blog',
                targetId: blog._id,
                targetLabel: blog.title,
                status: blog.status,
                metadata: {
                    previousStatus,
                    nextStatus: blog.status,
                },
            });
        } else if (isOwner) {
            await logActivity(req, {
                user: req.user,
                action: 'UPDATE_BLOG',
                module: 'blogs',
                description: `${req.user.name} updated blog "${blog.title}".`,
                targetType: 'blog',
                targetId: blog._id,
                targetLabel: blog.title,
                status: 'success',
            });
        }

        const populated = await Blog.findById(blog._id).populate(populateAuthor).populate(populateComments);
        return res.json(populated);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to update blog post' });
    }
};

const deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;

        console.log('deleteBlog params:', req.params, 'user:', {
            id: req.user?._id ? String(req.user._id) : null,
            role: req.user?.role || null,
        });

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid blog post id' });
        }

        if (!req.user) {
            return res.status(401).json({ message: 'Authentication is required' });
        }

        const blog = await Blog.findById(id);

        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        const isOwner = String(blog.author) === String(req.user._id);
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'You do not have permission to delete this blog post' });
        }

        await Blog.findByIdAndDelete(id);
        await logActivity(req, {
            user: req.user,
            action: 'DELETE_BLOG',
            module: 'blogs',
            description: `${req.user.name} deleted blog "${blog.title}".`,
            targetType: 'blog',
            targetId: blog._id,
            targetLabel: blog.title,
            status: 'success',
        });
        return res.json({ message: 'Blog deleted successfully' });
    } catch (error) {
        console.error('deleteBlog failed:', error);
        return res.status(500).json({ message: 'Failed to delete blog post', error: error.message });
    }
};

const likeBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        const userId = String(req.user._id);
        const existingIndex = blog.likes.findIndex((id) => String(id) === userId);

        if (existingIndex >= 0) {
            blog.likes.splice(existingIndex, 1);
        } else {
            blog.likes.push(req.user._id);
        }

        await blog.save();
        await logActivity(req, {
            user: req.user,
            action: 'LIKE_BLOG',
            module: 'blogs',
            description: `${req.user.name} liked the blog: ${blog.title}.`,
            targetType: 'blog',
            targetId: blog._id,
            targetLabel: blog.title,
            status: 'success',
        });
        const populated = await Blog.findById(blog._id).populate(populateAuthor).populate(populateComments);
        return res.json(populated);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to update like' });
    }
};

const commentBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        const text = String(req.body.text || '').trim();
        if (!text) {
            return res.status(400).json({ message: 'Comment text is required' });
        }

        blog.comments.push({
            userId: req.user._id,
            userName: req.user.name,
            text,
        });

        await blog.save();
        await logActivity(req, {
            user: req.user,
            action: 'ADD_COMMENT',
            module: 'blogs',
            description: `${req.user.name} commented on the blog: ${blog.title}.`,
            targetType: 'blog',
            targetId: blog._id,
            targetLabel: blog.title,
            status: 'success',
        });
        const populated = await Blog.findById(blog._id).populate(populateAuthor).populate(populateComments);
        return res.json(populated);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to post comment' });
    }
};

module.exports = {
    getBlogs,
    getBlogById,
    createBlog,
    updateBlog,
    deleteBlog,
    likeBlog,
    commentBlog,
};
