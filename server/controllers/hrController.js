const mongoose = require('mongoose');
const Internship = require('../models/Internship');
const InternshipApplication = require('../models/InternshipApplication');
const User = require('../models/User');
const { logActivity } = require('../utils/logActivity');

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

const buildHrInternshipPayload = (body = {}, user) => {
    const title = String(body.jobTitle || body.title || '').trim();
    const internshipType = String(body.internshipType || body.type || '').trim() || 'Full-Time';
    const applicationDeadline = body.applicationDeadline || body.deadline || null;
    const status = String(body.status || 'pending').trim().toLowerCase();

    return {
        createdBy: user._id,
        hrId: user._id,
        createdByRole: 'hr',
        jobTitle: title,
        title,
        companyName: String(body.companyName || '').trim(),
        type: internshipType,
        internshipType,
        category: String(body.category || '').trim(),
        image: String(body.image || body.coverImage || body.bannerImage || '').trim(),
        stipend: String(body.salary || body.stipend || '').trim(),
        location: String(body.location || '').trim(),
        duration: String(body.duration || '').trim(),
        deadline: applicationDeadline,
        applicationDeadline,
        description: String(body.description || '').trim(),
        requirements: normalizeList(body.requirements),
        responsibilities: normalizeList(body.responsibilities),
        skills: normalizeList(body.skills),
        companyOverview: String(body.companyOverview || '').trim(),
        status: ['pending', 'approved', 'rejected'].includes(status) ? status : 'pending',
    };
};

const validatePayload = (payload) => {
    const required = [
        ['title', 'Job title is required'],
        ['companyName', 'Company name is required'],
        ['type', 'Internship type is required'],
        ['category', 'Category / field is required'],
        ['description', 'Full job description is required'],
    ];

    for (const [field, message] of required) {
        if (!payload[field]) {
            return message;
        }
    }

    return null;
};

const getHrDashboard = async (req, res) => {
    try {
        const hrId = req.user._id;

        const [posts, applications] = await Promise.all([
            Internship.find({ createdBy: hrId }).sort({ createdAt: -1 }),
            InternshipApplication.find({ hrId }).sort({ appliedAt: -1, createdAt: -1 }),
        ]);

        const summary = {
            totalPosts: posts.length,
            approvedPosts: posts.filter((post) => post.status === 'approved').length,
            pendingPosts: posts.filter((post) => post.status === 'pending').length,
            rejectedPosts: posts.filter((post) => post.status === 'rejected').length,
            totalApplicants: applications.length,
            pendingApplicants: applications.filter((app) => app.status === 'pending').length,
            acceptedApplicants: applications.filter((app) => ['accepted', 'hired'].includes(app.status)).length,
            rejectedApplicants: applications.filter((app) => app.status === 'rejected').length,
        };

        return res.status(200).json({
            role: 'hr',
            summary,
            posts,
            applications,
            user: {
                name: req.user.name,
                email: req.user.email,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not load HR dashboard', error: error.message });
    }
};

const getHrPosts = async (req, res) => {
    try {
        const posts = await Internship.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
        return res.json(posts);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load HR internship posts' });
    }
};

const createHrPost = async (req, res) => {
    try {
        const payload = buildHrInternshipPayload(req.body, req.user);
        payload.status = 'pending';
        payload.approvedBy = null;
        payload.approvedAt = null;
        payload.rejectedAt = null;
        payload.rejectionReason = '';
        const validationError = validatePayload(payload);

        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const post = await Internship.create(payload);
        await logActivity(req, {
            user: req.user,
            action: 'CREATE_INTERNSHIP',
            module: 'internships',
            description: `${req.user.name} created an internship post and sent it for admin approval.`,
            targetType: 'internship',
            targetId: post._id,
            targetLabel: post.title,
            status: 'success',
            metadata: {
                companyName: post.companyName,
                workflowStatus: post.status,
            },
        });
        return res.status(201).json(post);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to create internship post', error: error.message });
    }
};

const updateHrPost = async (req, res) => {
    try {
        const post = await Internship.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Internship post not found' });
        }

        if (String(post.createdBy) !== String(req.user._id)) {
            return res.status(403).json({ message: 'You do not have permission to edit this internship post' });
        }

        const payload = buildHrInternshipPayload(req.body, req.user);
        payload.status = 'pending';
        payload.approvedBy = null;
        payload.approvedAt = null;
        payload.rejectedAt = null;
        payload.rejectionReason = '';
        const validationError = validatePayload(payload);

        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        Object.assign(post, payload);
        await post.save();
        await logActivity(req, {
            user: req.user,
            action: 'UPDATE_INTERNSHIP',
            module: 'internships',
            description: `${req.user.name} updated internship "${post.title}" and returned it to admin review.`,
            targetType: 'internship',
            targetId: post._id,
            targetLabel: post.title,
            status: 'success',
            metadata: {
                companyName: post.companyName,
                workflowStatus: post.status,
            },
        });
        return res.json(post);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to update internship post' });
    }
};

const deleteHrPost = async (req, res) => {
    try {
        const post = await Internship.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Internship post not found' });
        }

        if (String(post.createdBy) !== String(req.user._id)) {
            return res.status(403).json({ message: 'You do not have permission to delete this internship post' });
        }

        await post.deleteOne();
        await InternshipApplication.deleteMany({ internshipId: post._id });
        await logActivity(req, {
            user: req.user,
            action: 'DELETE_INTERNSHIP',
            module: 'internships',
            description: `${req.user.name} deleted internship "${post.title}".`,
            targetType: 'internship',
            targetId: post._id,
            targetLabel: post.title,
            status: 'success',
        });
        return res.json({ message: 'Internship post deleted successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to delete internship post' });
    }
};

const getHrApplications = async (req, res) => {
    try {
        const query = { hrId: req.user._id };

        if (req.query.internshipId && mongoose.Types.ObjectId.isValid(req.query.internshipId)) {
            query.internshipId = req.query.internshipId;
        }

        const applications = await InternshipApplication.find(query)
            .populate('internshipId')
            .sort({ appliedAt: -1, createdAt: -1 });

        return res.json(applications);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load applications' });
    }
};

const respondToApplication = async (req, res) => {
    try {
        const application = await InternshipApplication.findById(req.params.id);

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        if (String(application.hrId) !== String(req.user._id)) {
            return res.status(403).json({ message: 'You do not have permission to manage this application' });
        }

        const status = String(req.body.status || '').trim().toLowerCase();
        const allowedStatuses = ['accepted', 'rejected', 'hired', 'reviewing', 'pending'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ message: 'A valid application status is required' });
        }

        if (status === 'rejected' && !String(req.body.hrResponseMessage || '').trim()) {
            return res.status(400).json({ message: 'A rejection response message is required' });
        }

        application.status = status;
        application.hrResponseMessage = String(req.body.hrResponseMessage || application.hrResponseMessage || '').trim();
        application.offerLetterUrl = String(req.body.offerLetterUrl || application.offerLetterUrl || '').trim();
        application.respondedAt = new Date();
        await application.save();

        if (['accepted', 'hired'].includes(status) && application.internId) {
            await User.findByIdAndUpdate(application.internId, {
                hiredCompanyId: String(application.companyName || '').trim(),
            });
        }

        await logActivity(req, {
            user: req.user,
            action: 'RESPOND_APPLICATION',
            module: 'internships',
            description: `${req.user.name} responded to ${application.internName}'s application for "${application.jobTitle || 'internship'}" with status: ${status}.`,
            targetType: 'internship_application',
            targetId: application._id,
            targetLabel: application.internName,
            status: 'success',
            metadata: {
                applicationStatus: status,
                internId: application.internId,
            },
        });

        const populated = await InternshipApplication.findById(application._id).populate('internshipId');
        return res.json(populated);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to respond to application' });
    }
};

module.exports = {
    getHrDashboard,
    getHrPosts,
    createHrPost,
    updateHrPost,
    deleteHrPost,
    getHrApplications,
    respondToApplication,
};
