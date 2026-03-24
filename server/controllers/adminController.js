const User = require('../models/User');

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

module.exports = {
    getAdminDashboard,
};
