const FeatureFlag = require('../models/FeatureFlag');

const DEFAULT_FEATURE_FLAGS = [
    {
        key: 'blog_system',
        name: 'Blog System',
        description: 'Controls blog listing, publishing, moderation, likes, and comments.',
        enabled: true,
    },
    {
        key: 'internship_posting',
        name: 'Internship Posting',
        description: 'Controls internship creation, approval, and public internship listing flows.',
        enabled: true,
    },
    {
        key: 'complaints_module',
        name: 'Complaints Module',
        description: 'Controls complaints-related admin navigation and placeholder routes.',
        enabled: true,
    },
    {
        key: 'reports_module',
        name: 'Reports Module',
        description: 'Controls reports-related admin navigation and placeholder routes.',
        enabled: true,
    },
    {
        key: 'notifications_module',
        name: 'Notifications Module',
        description: 'Controls notifications-related admin navigation and placeholder routes.',
        enabled: true,
    },
];

const seedFeatureFlags = async () => {
    for (const flag of DEFAULT_FEATURE_FLAGS) {
        await FeatureFlag.updateOne(
            { key: flag.key },
            { $setOnInsert: flag },
            { upsert: true },
        );
    }
};

seedFeatureFlags.DEFAULT_FEATURE_FLAGS = DEFAULT_FEATURE_FLAGS;

module.exports = seedFeatureFlags;
