const getSupervisorDashboard = async (req, res) => {
    try {
        return res.status(200).json({
            role: 'supervisor',
            summary: {
                assignedInterns: 4,
                pendingReviews: 7,
                completedCheckIns: 12,
            },
            user: {
                name: req.user.name,
                email: req.user.email,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not load supervisor dashboard', error: error.message });
    }
};

module.exports = {
    getSupervisorDashboard,
};
