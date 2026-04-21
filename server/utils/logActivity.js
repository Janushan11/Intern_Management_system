const SystemLog = require('../models/SystemLog');

const extractIpAddress = (req) => {
    const forwarded = req?.headers?.['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.trim()) {
        return forwarded.split(',')[0].trim();
    }

    return (
        req?.ip ||
        req?.socket?.remoteAddress ||
        req?.connection?.remoteAddress ||
        ''
    );
};

const sanitizeMetadata = (metadata) => {
    if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
        return {};
    }

    return Object.entries(metadata).reduce((acc, [key, value]) => {
        if (value === undefined) return acc;

        if (value === null) {
            acc[key] = null;
            return acc;
        }

        if (['string', 'number', 'boolean'].includes(typeof value)) {
            acc[key] = value;
            return acc;
        }

        if (Array.isArray(value)) {
            acc[key] = value.map((item) =>
                ['string', 'number', 'boolean'].includes(typeof item) || item === null
                    ? item
                    : String(item),
            );
            return acc;
        }

        if (typeof value === 'object') {
            acc[key] = JSON.parse(JSON.stringify(value));
            return acc;
        }

        acc[key] = String(value);
        return acc;
    }, {});
};

const logActivity = async (req, payload = {}) => {
    try {
        const actor = payload.user || req?.user || null;

        // Create the new log
        await SystemLog.create({
            userId: actor?._id || payload.userId || null,
            userName: String(payload.userName || actor?.name || 'Unknown User').trim(),
            userRole: String(payload.userRole || actor?.role || 'guest').trim().toLowerCase(),
            action: String(payload.action || '').trim().toUpperCase(),
            module: String(payload.module || '').trim().toLowerCase(),
            description: String(payload.description || '').trim(),
            targetType: String(payload.targetType || '').trim(),
            targetId: payload.targetId ? String(payload.targetId).trim() : '',
            targetLabel: String(payload.targetLabel || '').trim(),
            status: String(payload.status || 'success').trim().toLowerCase(),
            metadata: sanitizeMetadata(payload.metadata),
            ipAddress: String(payload.ipAddress || extractIpAddress(req) || '').trim(),
            userAgent: String(payload.userAgent || req?.headers?.['user-agent'] || '').trim(),
        });

        // FIFO Rotation: Keep only the latest 10 logs
        const logCount = await SystemLog.countDocuments();
        if (logCount > 10) {
            const oldestLogs = await SystemLog.find()
                .sort({ createdAt: 1 })
                .limit(logCount - 10);
            
            const idsToDelete = oldestLogs.map(log => log._id);
            if (idsToDelete.length > 0) {
                await SystemLog.deleteMany({ _id: { $in: idsToDelete } });
            }
        }
    } catch (error) {
        console.error('Activity log failed:', error.message);
    }
};

module.exports = {
    logActivity,
};
