const User = require('../models/User');
const { logActivity } = require('../utils/logActivity');

const DEFAULT_DASHBOARD_ORDER = ['summary', 'pendingApprovals', 'alerts', 'rejected'];
const DEFAULT_DASHBOARD_CARDS = DEFAULT_DASHBOARD_ORDER.map((id) => ({ id, visible: true }));

const sanitizeAdminPreferences = (preferences = {}) => {
    const dashboardOrder = Array.isArray(preferences.dashboardOrder) && preferences.dashboardOrder.length > 0
        ? preferences.dashboardOrder.map((item) => String(item).trim()).filter(Boolean)
        : DEFAULT_DASHBOARD_ORDER;

    const dashboardCardsInput = Array.isArray(preferences.dashboardCards) && preferences.dashboardCards.length > 0
        ? preferences.dashboardCards
        : DEFAULT_DASHBOARD_CARDS;

    const seen = new Set();
    const dashboardCards = dashboardCardsInput
        .map((card) => ({
            id: String(card?.id || '').trim(),
            visible: card?.visible !== false,
        }))
        .filter((card) => card.id)
        .filter((card) => {
            if (seen.has(card.id)) return false;
            seen.add(card.id);
            return true;
        });

    DEFAULT_DASHBOARD_ORDER.forEach((id) => {
        if (!dashboardCards.some((card) => card.id === id)) {
            dashboardCards.push({ id, visible: true });
        }
    });

    const mergedOrder = [
        ...dashboardOrder,
        ...dashboardCards.map((card) => card.id),
    ].filter((id, index, array) => id && array.indexOf(id) === index);

    return {
        theme: ['light', 'dark', 'system'].includes(preferences.theme) ? preferences.theme : 'light',
        language: ['en', 'ta', 'si'].includes(preferences.language) ? preferences.language : 'en',
        dashboardCards,
        dashboardOrder: mergedOrder,
    };
};

const getAdminPreferences = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('adminPreferences');
        return res.status(200).json(sanitizeAdminPreferences(user?.adminPreferences));
    } catch (error) {
        return res.status(500).json({ message: 'Could not load admin preferences', error: error.message });
    }
};

const updateAdminPreferences = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'Admin account not found' });
        }

        const nextPreferences = sanitizeAdminPreferences({
            ...user.adminPreferences?.toObject?.(),
            ...req.body,
        });

        user.adminPreferences = nextPreferences;
        await user.save();

        await logActivity(req, {
            user,
            action: 'UPDATE_ADMIN_PREFERENCES',
            module: 'admin',
            description: `${user.name} updated admin preferences.`,
            targetType: 'user',
            targetId: user._id,
            targetLabel: user.email,
            status: 'success',
            metadata: {
                theme: nextPreferences.theme,
                language: nextPreferences.language,
            },
        });

        return res.status(200).json(nextPreferences);
    } catch (error) {
        return res.status(500).json({ message: 'Could not update admin preferences', error: error.message });
    }
};

module.exports = {
    DEFAULT_DASHBOARD_ORDER,
    DEFAULT_DASHBOARD_CARDS,
    sanitizeAdminPreferences,
    getAdminPreferences,
    updateAdminPreferences,
};
