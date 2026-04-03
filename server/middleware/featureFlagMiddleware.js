const FeatureFlag = require('../models/FeatureFlag');

const getFeatureFlagState = async (key) => {
    const normalizedKey = String(key || '').trim().toLowerCase();
    if (!normalizedKey) {
        return true;
    }

    try {
        const flag = await FeatureFlag.findOne({ key: normalizedKey }).select('enabled');
        if (!flag) {
            return true;
        }

        return flag.enabled !== false;
    } catch (error) {
        return true;
    }
};

const requireFeatureFlag = (key, options = {}) => async (req, res, next) => {
    const enabled = await getFeatureFlagState(key);

    if (enabled) {
        return next();
    }

    if (options.allowAdminBypass && req.user?.role === 'admin') {
        return next();
    }

    return res.status(503).json({
        message: options.message || 'This feature is currently disabled by an administrator.',
        featureKey: String(key || '').trim().toLowerCase(),
    });
};

module.exports = {
    getFeatureFlagState,
    requireFeatureFlag,
};
