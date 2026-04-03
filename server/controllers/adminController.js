const mongoose = require('mongoose');
const User = require('../models/User');
const Internship = require('../models/Internship');
const SystemLog = require('../models/SystemLog');
const { logActivity } = require('../utils/logActivity');
const {
    getAdminPreferences,
    updateAdminPreferences,
} = require('./adminPreferenceController');

const sanitizeAdminUser = (user) => ({
    _id: user._id,
    id: String(user._id),
    name: user.name || 'Unknown User',
    email: user.email || '',
    role:
        user.role === 'hr'
            ? 'Company'
            : user.role === 'intern'
                ? 'Intern'
                : user.role === 'supervisor'
                    ? 'Supervisor'
                    : 'Admin',
    org:
        user.organization ||
        user.hrDepartment ||
        user.department ||
        user.university ||
        user.companyAddress ||
        'Skill Nest',
    status: user.isActive === false ? 'Blocked' : 'Active',
    registered: new Date(user.createdAt || Date.now()).toLocaleDateString(),
    avatar:
        user.profilePicture ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=F1F5F9&color=64748B&bold=true`,
});

const sanitizeAdminInternship = (internship) => ({
    _id: internship._id,
    id: String(internship._id),
    title: internship.title,
    companyName: internship.companyName,
    location: internship.location,
    type: internship.internshipType || internship.type || 'Internship',
    category: internship.category,
    status: internship.status,
    createdAt: internship.createdAt,
    updatedAt: internship.updatedAt,
    applicationDeadline: internship.applicationDeadline || internship.deadline || null,
    rejectionReason: internship.rejectionReason || '',
    approvedAt: internship.approvedAt || null,
    rejectedAt: internship.rejectedAt || null,
    approvedBy: internship.approvedBy
        ? {
            _id: internship.approvedBy._id,
            name: internship.approvedBy.name,
            email: internship.approvedBy.email,
        }
        : null,
    hr: internship.createdBy
        ? {
            _id: internship.createdBy._id,
            name: internship.createdBy.name,
            email: internship.createdBy.email,
            organization:
                internship.createdBy.organization ||
                internship.createdBy.hrDepartment ||
                internship.createdBy.department ||
                internship.createdBy.companyAddress ||
                '',
        }
        : null,
});

const sanitizeSystemLog = (log) => ({
    _id: log._id,
    id: String(log._id),
    userId: log.userId || null,
    userName: log.userName || 'Unknown User',
    userRole: log.userRole || 'guest',
    action: log.action,
    module: log.module,
    description: log.description,
    targetType: log.targetType || '',
    targetId: log.targetId || '',
    targetLabel: log.targetLabel || '',
    status: log.status || 'success',
    metadata: log.metadata || {},
    ipAddress: log.ipAddress || '',
    userAgent: log.userAgent || '',
    createdAt: log.createdAt,
    updatedAt: log.updatedAt,
});

const getAdminDashboard = async (req, res) => {
    try {
        const [totalUsers, internCount, supervisorCount, hrCount] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: 'intern' }),
            User.countDocuments({ role: 'supervisor' }),
            User.countDocuments({ role: 'hr' }),
        ]);

        return res.status(200).json({
            role: 'admin',
            summary: {
                totalUsers,
                internCount,
                supervisorCount,
                hrCount,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not load admin dashboard', error: error.message });
    }
};

const getAdminUsers = async (req, res) => {
    try {
        const users = await User.find({})
            .select('name email role isActive createdAt organization hrDepartment department university companyAddress profilePicture')
            .sort({ createdAt: -1 });

        return res.status(200).json(users.map(sanitizeAdminUser));
    } catch (error) {
        return res.status(500).json({ message: 'Could not load admin users', error: error.message });
    }
};

const deleteAdminUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid user id' });
        }

        if (String(req.user._id) === String(id)) {
            return res.status(400).json({ message: 'Admin users cannot delete their own account here' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        await user.deleteOne();
        await logActivity(req, {
            user: req.user,
            action: 'DELETE_USER',
            module: 'admin',
            description: `${req.user.name} removed user ${user.name}.`,
            targetType: 'user',
            targetId: user._id,
            targetLabel: user.email,
            status: 'success',
            metadata: {
                deletedUserRole: user.role,
            },
        });
        return res.status(200).json({ message: 'User removed successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Could not delete user', error: error.message });
    }
};

const createAdminUser = async (req, res) => {
    try {
        const { name, email, password, role, ...otherFields } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: 'Name, email, password, and role are required' });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const existing = await User.findOne({ email: normalizedEmail });

        if (existing) {
            return res.status(409).json({ message: 'An account already exists for this email address' });
        }

        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: role.toLowerCase().trim(),
            ...otherFields,
        });

        await logActivity(req, {
            user: req.user,
            action: 'CREATE_USER',
            module: 'admin',
            description: `${req.user.name} provisioned a new ${newUser.role} account for ${newUser.name}.`,
            targetType: 'user',
            targetId: newUser._id,
            targetLabel: newUser.email,
            status: 'success',
            metadata: {
                createdRole: newUser.role,
            },
        });

        return res.status(201).json({
            message: 'User provisioned successfully',
            user: sanitizeAdminUser(newUser),
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not provision new user', error: error.message });
    }
};

const updateAdminUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { password, ...updateData } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid user id' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Prevent admin from changing their own role or status here to avoid lockout
        if (String(req.user._id) === String(id)) {
            delete updateData.role;
            delete updateData.isActive;
        }

        if (password) {
            const bcrypt = require('bcryptjs');
            user.password = await bcrypt.hash(password, 10);
        }

        // Apply other updates
        Object.keys(updateData).forEach((key) => {
            if (updateData[key] !== undefined) {
                user[key] = updateData[key];
            }
        });

        await user.save();

        await logActivity(req, {
            user: req.user,
            action: 'UPDATE_USER',
            module: 'admin',
            description: `${req.user.name} updated the profile of user ${user.name}.`,
            targetType: 'user',
            targetId: user._id,
            targetLabel: user.email,
            status: 'success',
            metadata: {
                updatedFields: Object.keys(updateData),
            },
        });

        return res.status(200).json({
            message: 'User updated successfully',
            user: sanitizeAdminUser(user),
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not update user', error: error.message });
    }
};

const getAdminInternships = async (req, res) => {
    try {
        const requestedStatus = String(req.query.status || 'pending').trim().toLowerCase();
        const allowedStatuses = ['pending', 'approved', 'rejected', 'all'];

        if (!allowedStatuses.includes(requestedStatus)) {
            return res.status(400).json({ message: 'Invalid internship status filter' });
        }

        const query = requestedStatus === 'all' ? {} : { status: requestedStatus };
        const internships = await Internship.find(query)
            .populate('createdBy', 'name email organization hrDepartment department companyAddress')
            .populate('approvedBy', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json(internships.map(sanitizeAdminInternship));
    } catch (error) {
        return res.status(500).json({ message: 'Could not load admin internships', error: error.message });
    }
};

const getAdminLogs = async (req, res) => {
    try {
        const page = Math.max(Number(req.query.page || 1), 1);
        const limit = Math.min(Math.max(Number(req.query.limit || 12), 1), 100);
        const search = String(req.query.search || '').trim();
        const role = String(req.query.role || '').trim().toLowerCase();
        const moduleName = String(req.query.module || '').trim().toLowerCase();
        const action = String(req.query.action || '').trim().toUpperCase();
        const user = String(req.query.user || '').trim();
        const dateFrom = String(req.query.dateFrom || '').trim();
        const dateTo = String(req.query.dateTo || '').trim();

        const query = {};

        if (role) {
            query.userRole = role;
        }

        if (moduleName) {
            query.module = moduleName;
        }

        if (action) {
            query.action = action;
        }

        if (user) {
            query.userName = { $regex: user, $options: 'i' };
        }

        if (dateFrom || dateTo) {
            query.createdAt = {};

            if (dateFrom) {
                const from = new Date(dateFrom);
                if (!Number.isNaN(from.getTime())) {
                    query.createdAt.$gte = from;
                }
            }

            if (dateTo) {
                const to = new Date(dateTo);
                if (!Number.isNaN(to.getTime())) {
                    to.setHours(23, 59, 59, 999);
                    query.createdAt.$lte = to;
                }
            }

            if (Object.keys(query.createdAt).length === 0) {
                delete query.createdAt;
            }
        }

        if (search) {
            query.$or = [
                { userName: { $regex: search, $options: 'i' } },
                { action: { $regex: search, $options: 'i' } },
                { module: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { targetLabel: { $regex: search, $options: 'i' } },
                { targetId: { $regex: search, $options: 'i' } },
            ];
        }

        const [logs, total, filterOptions] = await Promise.all([
            SystemLog.find(query)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            SystemLog.countDocuments(query),
            Promise.all([
                SystemLog.distinct('userRole'),
                SystemLog.distinct('module'),
                SystemLog.distinct('action'),
                SystemLog.distinct('userName'),
            ]),
        ]);

        const [roles, modules, actions, users] = filterOptions;

        return res.status(200).json({
            items: logs.map(sanitizeSystemLog),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.max(Math.ceil(total / limit), 1),
                hasNextPage: page * limit < total,
                hasPrevPage: page > 1,
            },
            filters: {
                roles: roles.filter(Boolean).sort(),
                modules: modules.filter(Boolean).sort(),
                actions: actions.filter(Boolean).sort(),
                users: users.filter(Boolean).sort(),
            },
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not load system logs', error: error.message });
    }
};

const getAdminLogStats = async (req, res) => {
    try {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        const [logsToday, internshipActions, blogActions, authEvents] = await Promise.all([
            SystemLog.countDocuments({ createdAt: { $gte: startOfToday } }),
            SystemLog.countDocuments({ module: 'internships' }),
            SystemLog.countDocuments({ module: 'blogs' }),
            SystemLog.countDocuments({ module: 'auth' }),
        ]);

        return res.status(200).json({
            logsToday,
            internshipActions,
            blogActions,
            authEvents,
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not load log stats', error: error.message });
    }
};

const approveInternship = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid internship id' });
        }

        const internship = await Internship.findById(id);
        if (!internship) {
            return res.status(404).json({ message: 'Internship post not found' });
        }

        internship.status = 'approved';
        internship.approvedBy = req.user._id;
        internship.approvedAt = new Date();
        internship.rejectedAt = null;
        internship.rejectionReason = '';
        await internship.save();

        await logActivity(req, {
            user: req.user,
            action: 'APPROVE_INTERNSHIP',
            module: 'internships',
            description: `${req.user.name} approved internship "${internship.title}".`,
            targetType: 'internship',
            targetId: internship._id,
            targetLabel: internship.title,
            status: 'approved',
            metadata: {
                companyName: internship.companyName,
            },
        });

        const populated = await Internship.findById(id)
            .populate('createdBy', 'name email organization hrDepartment department companyAddress')
            .populate('approvedBy', 'name email');

        return res.status(200).json({
            message: 'Internship approved successfully',
            internship: sanitizeAdminInternship(populated),
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not approve internship', error: error.message });
    }
};

const rejectInternship = async (req, res) => {
    try {
        const { id } = req.params;
        const rejectionReason = String(req.body.rejectionReason || '').trim();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid internship id' });
        }

        const internship = await Internship.findById(id);
        if (!internship) {
            return res.status(404).json({ message: 'Internship post not found' });
        }

        internship.status = 'rejected';
        internship.approvedBy = req.user._id;
        internship.approvedAt = null;
        internship.rejectedAt = new Date();
        internship.rejectionReason = rejectionReason;
        await internship.save();

        await logActivity(req, {
            user: req.user,
            action: 'REJECT_INTERNSHIP',
            module: 'internships',
            description: `${req.user.name} rejected internship "${internship.title}".`,
            targetType: 'internship',
            targetId: internship._id,
            targetLabel: internship.title,
            status: 'rejected',
            metadata: {
                companyName: internship.companyName,
                rejectionReason,
            },
        });

        const populated = await Internship.findById(id)
            .populate('createdBy', 'name email organization hrDepartment department companyAddress')
            .populate('approvedBy', 'name email');

        return res.status(200).json({
            message: 'Internship rejected successfully',
            internship: sanitizeAdminInternship(populated),
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not reject internship', error: error.message });
    }
};

module.exports = {
    getAdminDashboard,
    getAdminUsers,
    deleteAdminUser,
    getAdminInternships,
    getAdminLogs,
    getAdminLogStats,
    approveInternship,
    rejectInternship,
    createAdminUser,
    updateAdminUser,
    getAdminPreferences,
    updateAdminPreferences,
};
