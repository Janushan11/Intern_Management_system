const mongoose = require('mongoose');
const Internship = require('../models/Internship');
const InternshipComment = require('../models/InternshipComment');
const { logActivity } = require('../utils/logActivity');

const buildCommentPayload = (comment) => ({
    _id: comment._id,
    internshipId: comment.internshipId,
    userId: comment.userId?._id || comment.userId,
    userName: comment.userName,
    commentText: comment.commentText,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
});

const normalizeList = (value) => {
    if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
    }

    if (typeof value === 'string') {
        return value
            .split('\n')
            .map((item) => item.replace(/^[-*]\s*/, '').trim())
            .filter(Boolean);
    }

    return [];
};

const buildInternshipPayload = (body = {}, user = null) => {
    const title = String(body.jobTitle || body.title || '').trim();
    const type = String(body.internshipType || body.type || '').trim();
    const deadline = body.applicationDeadline || body.deadline || null;
    const status = String(body.status || '').trim().toLowerCase();
    const allowedStatuses = user?.role === 'admin' ? ['pending', 'approved', 'rejected'] : ['pending'];

    return {
        createdBy: user?._id || body.createdBy || null,
        hrId: user?._id || body.hrId || body.createdBy || null,
        createdByRole: user?.role || body.createdByRole || 'hr',
        jobTitle: title,
        title,
        companyName: String(body.companyName || '').trim(),
        stipend: String(body.salary || body.stipend || '').trim(),
        location: String(body.location || '').trim(),
        type: type || 'Full-Time',
        internshipType: type || 'Full-Time',
        category: String(body.category || '').trim(),
        image: String(body.image || body.coverImage || body.bannerImage || '').trim(),
        duration: String(body.duration || '').trim(),
        deadline,
        applicationDeadline: deadline,
        description: String(body.description || body.fullJobDescription || '').trim(),
        requirements: normalizeList(body.requirements),
        responsibilities: normalizeList(body.responsibilities),
        skills: normalizeList(body.skills),
        companyOverview: String(body.companyOverview || '').trim(),
        status: allowedStatuses.includes(status) ? status : 'pending',
    };
};

const validateInternshipPayload = (payload) => {
    const requiredFields = [
        ['title', 'Job title is required'],
        ['companyName', 'Company name is required'],
        ['type', 'Internship type is required'],
        ['category', 'Category is required'],
        ['description', 'Full job description is required'],
    ];

    for (const [field, message] of requiredFields) {
        if (!payload[field]) {
            return message;
        }
    }

    return null;
};

const getInternships = async (req, res) => {
    try {
        const internships = await Internship.find({ status: 'approved' }).sort({ createdAt: -1 });
        return res.json(internships);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load internships' });
    }
};

const getInternshipById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        const internship = await Internship.findById(id);
        if (!internship) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        const canViewHidden =
            req.user &&
            (req.user.role === 'admin' ||
                (req.user.role === 'hr' && String(internship.createdBy) === String(req.user._id)));

        if (internship.status !== 'approved' && !canViewHidden) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        return res.json(internship);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load internship details' });
    }
};

const createInternship = async (req, res) => {
    try {
        const payload = buildInternshipPayload(req.body, req.user);
        const validationError = validateInternshipPayload(payload);

        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const internship = await Internship.create(payload);
        
        await logActivity(req, {
            user: req.user,
            action: 'CREATE_INTERNSHIP',
            module: 'internships',
            description: `${req.user.name} created a new internship listing: ${internship.title}.`,
            targetType: 'internship',
            targetId: internship._id,
            targetLabel: internship.title,
            status: 'success',
        });

        return res.status(201).json(internship);
    } catch (error) {
        return res.status(400).json({ message: 'Failed to create internship', error: error.message });
    }
};

const updateInternship = async (req, res) => {
    try {
        const internship = await Internship.findById(req.params.id);

        if (!internship) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        const isOwner = String(internship.createdBy) === String(req.user._id);
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'You do not have permission to edit this internship' });
        }

        const payload = buildInternshipPayload(req.body, internship.createdBy ? req.user : null);
        const validationError = validateInternshipPayload(payload);
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        Object.assign(internship, payload);
        await internship.save();

        await logActivity(req, {
            user: req.user,
            action: 'UPDATE_INTERNSHIP',
            module: 'internships',
            description: `${req.user.name} updated the internship: ${internship.title}.`,
            targetType: 'internship',
            targetId: internship._id,
            targetLabel: internship.title,
            status: 'success',
        });

        return res.json(internship);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to update internship' });
    }
};

const deleteInternship = async (req, res) => {
    try {
        const internship = await Internship.findById(req.params.id);

        if (!internship) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        const isOwner = String(internship.createdBy) === String(req.user._id);
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'You do not have permission to delete this internship' });
        }

        const deletedTitle = internship.title;
        const deletedId = internship._id;
        await internship.deleteOne();

        await logActivity(req, {
            user: req.user,
            action: 'DELETE_INTERNSHIP',
            module: 'internships',
            description: `${req.user.name} deleted the internship: ${deletedTitle}.`,
            targetType: 'internship',
            targetId: deletedId,
            targetLabel: deletedTitle,
            status: 'success',
        });

        return res.json({ message: 'Internship deleted successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to delete internship' });
    }
};

const getCommentsByInternshipId = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        const internship = await Internship.findById(id).select('_id status createdBy');
        if (!internship) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        const canViewHidden =
            req.user &&
            (req.user.role === 'admin' ||
                (req.user.role === 'hr' && String(internship.createdBy) === String(req.user._id)));

        if (internship.status !== 'approved' && !canViewHidden) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        const comments = await InternshipComment.find({ internshipId: id }).sort({ createdAt: -1 });
        return res.json(comments.map(buildCommentPayload));
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load comments' });
    }
};

const addCommentToInternship = async (req, res) => {
    try {
        const { id } = req.params;
        const commentText = String(req.body.commentText || req.body.text || '').trim();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        if (!commentText) {
            return res.status(400).json({ message: 'Comment text is required' });
        }

        const internship = await Internship.findById(id).select('_id status');
        if (!internship || internship.status !== 'approved') {
            return res.status(404).json({ message: 'Internship not found' });
        }

        const comment = await InternshipComment.create({
            internshipId: id,
            userId: req.user._id,
            userName: req.user.name,
            commentText,
        });

        await logActivity(req, {
            user: req.user,
            action: 'ADD_COMMENT',
            module: 'internships',
            description: `${req.user.name} commented on internship: ${internship.title || id}.`,
            targetType: 'internship',
            targetId: id,
            targetLabel: internship.title || 'Internship',
            status: 'success',
        });

        return res.status(201).json(buildCommentPayload(comment));
    } catch (error) {
        return res.status(500).json({ message: 'Failed to post comment' });
    }
};

module.exports = {
    getInternships,
    getInternshipById,
    createInternship,
    updateInternship,
    deleteInternship,
    getCommentsByInternshipId,
    addCommentToInternship,
};
