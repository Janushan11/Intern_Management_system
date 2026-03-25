const Role = require('../models/Role');
const User = require('../models/User');
const { logActivity } = require('../utils/logActivity');

// Predefined list of system permissions
const ALL_PERMISSIONS = [
    { value: 'manage_users', label: 'Manage Users', description: 'Create, update, and delete user accounts' },
    { value: 'manage_internships', label: 'Manage Internships', description: 'Create and edit internship listings' },
    { value: 'approve_internships', label: 'Approve Internships', description: 'Approve or reject internship submissions' },
    { value: 'manage_blogs', label: 'Manage Blogs', description: 'Moderate and delete blog posts' },
    { value: 'view_logs', label: 'View Audit Logs', description: 'Access system-wide activity logs' },
    { value: 'manage_roles', label: 'Manage Roles', description: 'Create and edit system roles and permissions' },
    { value: 'submit_feedback', label: 'Submit Feedback', description: 'Provide platform feedback' },
    { value: 'view_internships', label: 'View Internships', description: 'Browse approved internships' },
    { value: 'apply_internships', label: 'Apply for Internships', description: 'Submit applications for internships' },
    { value: 'submit_assessment', label: 'Take Assessments', description: 'Complete skill and role assessments' },
    { value: 'manage_cv', label: 'Manage CV', description: 'Use CV builder and upload documents' },
];

const getRoles = async (req, res) => {
    try {
        const roles = await Role.find({}).sort({ name: 1 });
        return res.status(200).json(roles);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to fetch roles', error: error.message });
    }
};

const getPermissions = async (req, res) => {
    return res.status(200).json(ALL_PERMISSIONS);
};

const createRole = async (req, res) => {
    try {
        const { name, description, permissions } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Role name is required' });
        }

        const existing = await Role.findOne({ name: name.toLowerCase().trim() });
        if (existing) {
            return res.status(409).json({ message: 'A role with this name already exists' });
        }

        const role = await Role.create({
            name: name.toLowerCase().trim(),
            description: description || '',
            permissions: Array.isArray(permissions) ? permissions : [],
            isSystem: false,
        });

        await logActivity(req, {
            user: req.user,
            action: 'CREATE_ROLE',
            module: 'admin',
            description: `${req.user.name} created a new role: ${role.name}.`,
            targetType: 'role',
            targetId: role._id,
            targetLabel: role.name,
            status: 'success',
        });

        return res.status(201).json(role);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to create role', error: error.message });
    }
};

const updateRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { description, permissions } = req.body;

        const role = await Role.findById(id);
        if (!role) {
            return res.status(404).json({ message: 'Role not found' });
        }

        if (role.isSystem && req.body.name && req.body.name.toLowerCase() !== role.name) {
            return res.status(400).json({ message: 'System role names cannot be changed' });
        }

        role.description = description !== undefined ? description : role.description;
        role.permissions = Array.isArray(permissions) ? permissions : role.permissions;
        
        if (!role.isSystem && req.body.name) {
            role.name = req.body.name.toLowerCase().trim();
        }

        await role.save();

        await logActivity(req, {
            user: req.user,
            action: 'UPDATE_ROLE',
            module: 'admin',
            description: `${req.user.name} updated permissions for role: ${role.name}.`,
            targetType: 'role',
            targetId: role._id,
            targetLabel: role.name,
            status: 'success',
        });

        return res.status(200).json(role);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to update role', error: error.message });
    }
};

const deleteRole = async (req, res) => {
    try {
        const { id } = req.params;
        const role = await Role.findById(id);

        if (!role) {
            return res.status(404).json({ message: 'Role not found' });
        }

        if (role.isSystem) {
            return res.status(400).json({ message: 'System roles cannot be deleted' });
        }

        // Check if any users are using this role
        const userCount = await User.countDocuments({ role: role.name });
        if (userCount > 0) {
            return res.status(400).json({ message: `Cannot delete role '${role.name}' because it is assigned to ${userCount} users.` });
        }

        await role.deleteOne();

        await logActivity(req, {
            user: req.user,
            action: 'DELETE_ROLE',
            module: 'admin',
            description: `${req.user.name} deleted role: ${role.name}.`,
            targetType: 'role',
            targetId: role._id,
            targetLabel: role.name,
            status: 'success',
        });

        return res.status(200).json({ message: 'Role deleted successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to delete role', error: error.message });
    }
};

module.exports = {
    getRoles,
    getPermissions,
    createRole,
    updateRole,
    deleteRole,
};
