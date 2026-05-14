const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Middleware to ensure user is authenticated
const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    res.status(401).json({ error: 'Unauthorized' });
};

// GET /api/services/public - Decommissioned
router.get('/services/public', async (req, res) => {
    res.json({ success: true, services: [] });
});

// GET /api/settings/public - Minimal Forensic Settings
router.get('/settings/public', async (req, res) => {
    try {
        const User = mongoose.model('User');
        const admin = await User.findOne({ username: 'admin' });

        res.json({
            downloadLink: "",
            tutorialVideoUrl: "",
            downloads: [],
            freeBypassMaxHours: 0,
            requireSocialVerification: false,
            youtubeChannelUrl: '',
            instagramProfileUrl: '',
            upiEnabled: false
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// GET /api/auth/discord/me - Sanitized Discord user info
router.get('/auth/discord/me', isAuthenticated, async (req, res) => {
    try {
        const User = mongoose.model('User');
        const user = await User.findById(req.session.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        res.json({
            discordUserId: user.discordId,
            username: user.username,
            globalName: user.discordUsername || user.username,
            avatar: user.discordAvatar,
            verified: user.whitelisted || user.isAdmin || user.isOwner || user.isSuperAdmin,
            avatarUrl: user.discordAvatar ? `https://cdn.discordapp.com/avatars/${user.discordId}/${user.discordAvatar}.png` : null,
            isFreeBypass: false
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// GET /api/profile - Current user profile info
router.get('/profile', isAuthenticated, async (req, res) => {
    try {
        const User = mongoose.model('User');
        const user = await User.findById(req.session.userId).select('username isAdmin isSuperAdmin isOwner');
        if (!user) return res.status(404).json({ error: 'User not found' });

        res.json({
            username: user.username,
            liveCheatUrl: null,
            isAdmin: user.isAdmin || user.isSuperAdmin || user.isOwner
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// GET /api/free-bypass/uids - Decommissioned
router.get('/free-bypass/uids', isAuthenticated, async (req, res) => {
    res.json({ uids: [], maxHours: 0 });
});

// POST /api/free-bypass/uids - Decommissioned
router.post('/free-bypass/uids', isAuthenticated, async (req, res) => {
    res.status(403).json({ error: 'Feature decommissioned' });
});

// POST /api/auth/logout
router.post('/auth/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

module.exports = router;
