const FeatureFlag = require('../models/FeatureFlag');

/**
 * Middleware to check if a specific feature flag is enabled.
 * If the flag is disabled in the database, returns a 403 Forbidden error.
 * If the flag is missing, it defaults to ENABLED.
 * 
 * @param {string} flagKey - The key of the feature flag to check.
 */
const checkFeatureFlag = (flagKey) => async (req, res, next) => {
    try {
        const flag = await FeatureFlag.findOne({ key: flagKey });
        
        // If flag exists and is disabled, block the request.
        // We allow the request if the flag is enabled OR if the flag is missing (seed/fallback).
        if (flag && flag.enabled === false) {
            return res.status(403).json({
                message: `This module (${flag.name}) is currently disabled by an administrator.`,
                flagKey,
                error: 'FEATURE_DISABLED',
            });
        }
        
        next();
    } catch (error) {
        console.error(`Error checking feature flag [${flagKey}]:`, error);
        // On error, we fail open (allow the request) to avoid breaking the app 
        // due to database connectivity issues.
        next();
    }
};

module.exports = checkFeatureFlag;
