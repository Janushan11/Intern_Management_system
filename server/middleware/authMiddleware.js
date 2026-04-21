const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Role = require('../models/Role');

const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization || '';

        if (!authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Authorization token is required' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id)
            .select('-password')
            .populate('roleId');

        if (!user) {
            return res.status(401).json({ message: 'User account no longer exists' });
        }

        req.user = user;
        return next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};

const requireRole = (...allowedRoles) => (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Authentication is required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'You do not have permission to access this resource' });
    }

    return next();
};

const requirePermission = (permission) => async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication is required' });
        }

        // If user is already an admin string role, allow all (safety net for initial bootstrapping)
        if (req.user.role === 'admin') {
            return next();
        }

        let userPermissions = [];

        if (req.user.roleId && Array.isArray(req.user.roleId.permissions)) {
            userPermissions = req.user.roleId.permissions;
        } else {
            // Fallback for system roles where roleId might not be set yet
            const systemRole = await Role.findOne({ name: req.user.role });
            if (systemRole) {
                userPermissions = systemRole.permissions;
            }
        }

        if (!userPermissions.includes(permission)) {
            return res.status(403).json({ 
                message: `You do not have the required permission: ${permission.replace(/_/g, ' ')}` 
            });
        }

        return next();
    } catch (error) {
        return res.status(500).json({ message: 'Access control failure', error: error.message });
    }
};

module.exports = {
    verifyToken,
    requireRole,
    requirePermission,
};
