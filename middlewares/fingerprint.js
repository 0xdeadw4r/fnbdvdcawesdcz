const crypto = require('crypto');

// Normalize IP address to consistent format
function normalizeIP(ip) {
    if (!ip) return '127.0.0.1';
    if (ip === '::1' || ip === '::ffff:127.0.0.1' || ip === 'localhost') {
        return '127.0.0.1';
    }
    if (ip.startsWith('::ffff:')) {
        return ip.substring(7);
    }
    if (ip.includes(',')) {
        return ip.split(',')[0].trim();
    }
    return ip;
}

// Generate network fingerprint
function generateNetworkFingerprint(req) {
    const userAgent = req.headers['user-agent'] || 'unknown';
    const fingerprint = crypto.createHash('sha256').update(userAgent).digest('hex');
    return fingerprint;
}

// Check if network fingerprint matches
async function checkNetworkFingerprint(req, res, next) {
    if (req.path.includes('/api/')) {
        return next();
    }
    if (req.path.includes('/login') ||
        req.path.includes('/register') ||
        req.path.includes('/auth/discord') ||
        req.path === '/') {
        return next();
    }
    if (!req.session.userId) {
        return next();
    }

    try {
        const User = require('../models/User');
        const user = await User.findById(req.session.userId);

        if (!user || user.isAdmin || user.isOwner || user.isGuest) {
            return next();
        }

        const currentFingerprint = generateNetworkFingerprint(req);

        if (!user.networkFingerprint) {
            user.networkFingerprint = currentFingerprint;
            user.fingerprintLockedAt = new Date();
            await user.save();
            return next();
        }

        if (user.networkFingerprint !== currentFingerprint) {
            req.session.destroy();
            return res.redirect('/login?error=device_changed');
        }

        next();
    } catch (error) {
        console.error('Fingerprint check error:', error);
        next();
    }
}

module.exports = {
    generateNetworkFingerprint,
    checkNetworkFingerprint
};
