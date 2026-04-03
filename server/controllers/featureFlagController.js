const FeatureFlag = require('../models/FeatureFlag');
const seedFeatureFlags = require('../utils/seedFeatureFlags');
const { logActivity } = require('../utils/logActivity');

const sanitizeFeatureFlag = (flag) => ({
    _id: flag._id,
    id: String(flag._id),
    key: flag.key,
    name: flag.name,
    description: flag.description || '',
    enabled: flag.enabled !== false,
    createdAt: flag.createdAt,
    updatedAt: flag.updatedAt,
});

const getPublicFeatureFlags = async (req, res) => {
    try {
        await seedFeatureFlags();
        const flags = await FeatureFlag.find({}).sort({ key: 1 });
        return res.status(200).json(flags.map(sanitizeFeatureFlag));
    } catch (error) {
        return res.status(500).json({ message: 'Could not load feature flags', error: error.message });
    }
};

const getAdminFeatureFlags = async (req, res) => {
    try {
        await seedFeatureFlags();
        const flags = await FeatureFlag.find({}).sort({ key: 1 });
        return res.status(200).json(flags.map(sanitizeFeatureFlag));
    } catch (error) {
        return res.status(500).json({ message: 'Could not load feature flags', error: error.message });
    }
};

const updateFeatureFlag = async (req, res) => {
    try {
        const key = String(req.params.key || '').trim().toLowerCase();
        const requestedEnabled = req.body.enabled;

        if (typeof requestedEnabled !== 'boolean') {
            return res.status(400).json({ message: 'Feature flag enabled state must be a boolean' });
        }

        await seedFeatureFlags();
        const flag = await FeatureFlag.findOne({ key });

        if (!flag) {
            return res.status(404).json({ message: 'Feature flag not found' });
        }

        flag.enabled = requestedEnabled;
        await flag.save();

        await logActivity(req, {
            user: req.user,
            action: 'UPDATE_FEATURE_FLAG',
            module: 'admin',
            description: `${req.user.name} ${requestedEnabled ? 'enabled' : 'disabled'} feature flag "${flag.key}".`,
            targetType: 'feature_flag',
            targetId: flag._id,
            targetLabel: flag.key,
            status: 'success',
            metadata: {
                enabled: requestedEnabled,
            },
        });

        return res.status(200).json(sanitizeFeatureFlag(flag));
    } catch (error) {
        return res.status(500).json({ message: 'Could not update feature flag', error: error.message });
    }
};

module.exports = {
    getPublicFeatureFlags,
    getAdminFeatureFlags,
    updateFeatureFlag,
};
