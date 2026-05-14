const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/User');
const Activity = require('../models/Activity');
const ChatMessage = require('../models/ChatMessage');
const TournamentSession = require('../models/TournamentSession');
const Alert = require('../models/Alert');
const Telemetry = require('../models/Telemetry');

// --- Middleware ---

const requireAuth = (req, res, next) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Not authenticated' });
    next();
};

const requireAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.session.userId);
        if (!user || (!user.isAdmin && !user.isSuperAdmin && !user.isOwner)) {
            return res.status(403).json({ error: 'Admin access required' });
        }
        next();
    } catch (e) {
        res.status(500).json({ error: 'Auth check failed' });
    }
};

const requireSuperAdminOnly = async (req, res, next) => {
    try {
        const user = await User.findById(req.session.userId);
        if (!user || (!user.isSuperAdmin && !user.isOwner)) {
            return res.status(403).json({ error: 'Super Admin access required' });
        }
        next();
    } catch (e) {
        res.status(500).json({ error: 'Auth check failed' });
    }
};

const logActivity = async (username, type, description) => {
    try {
        await Activity.create({ username, type, description });
    } catch (err) {
        console.error('Activity log error:', err.message);
    }
};

// --- Dashboard & Stats ---

router.get('/stats', requireAuth, requireAdmin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({});
        const recentActivity = await Activity.countDocuments({
            createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        });

        res.json({
            success: true,
            totalUsers,
            recentActivity,
            timestamp: new Date()
        });
    } catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// --- User Management ---

router.get('/users', requireAuth, requireAdmin, async (req, res) => {
    try {
        const currentUser = await User.findById(req.session.userId);
        let users;

        // If not super admin, hide other admins/owners
        if (currentUser.isSuperAdmin || currentUser.isOwner) {
            users = await User.find({}).sort({ createdAt: -1 });
        } else {
            users = await User.find({ isAdmin: false, isSuperAdmin: false, isOwner: false }).sort({ createdAt: -1 });
        }
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

router.post('/create-account', requireAuth, requireAdmin, async (req, res) => {
    const { username, password, isAdmin, isOwner, isLimitedAdmin, accountType, plan, customScanLimit } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    try {
        const existing = await User.findOne({ username: username.toLowerCase() });
        if (existing) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const creator = await User.findById(req.session.userId);

        const newUser = await User.create({
            username: username.toLowerCase(),
            password,
            isAdmin: !!isAdmin,
            isOwner: !!isOwner,
            isLimitedAdmin: !!isLimitedAdmin,
            accountType: accountType || 'USER',
            plan: plan || 'free',
            customScanLimit: customScanLimit !== undefined ? customScanLimit : null,
            whitelisted: true
        });

        await logActivity(creator.username, 'admin', `Created user ${username}`);
        res.json({ success: true, user: newUser });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create user' });
    }
});

router.post('/delete-user', requireAuth, requireAdmin, async (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: 'Username required' });

    try {
        const target = await User.findOne({ username: username.toLowerCase() });
        if (!target) return res.status(404).json({ error: 'User not found' });

        // Prevention: Cannot delete self or higher roles
        const admin = await User.findById(req.session.userId);
        if (target._id.toString() === admin._id.toString()) {
            return res.status(400).json({ error: 'Cannot delete yourself' });
        }

        await User.deleteOne({ _id: target._id });

        await logActivity(req.session.user.username, 'admin', `Deleted user ${username}`);
        res.json({ success: true, message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Delete failed' });
    }
});

router.post('/update-user', requireAuth, requireAdmin, async (req, res) => {
    const { username, accountType, isLimitedAdmin, isSuperAdmin, isOwner, isAdmin, plan, customScanLimit } = req.body;

    try {
        const user = await User.findOne({ username: username.toLowerCase() });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const updater = req.session.user;

        if (accountType !== undefined) user.accountType = accountType;
        if (isLimitedAdmin !== undefined) user.isLimitedAdmin = isLimitedAdmin;
        if (isSuperAdmin !== undefined) user.isSuperAdmin = isSuperAdmin;
        if (isOwner !== undefined) user.isOwner = isOwner;
        if (isAdmin !== undefined) user.isAdmin = isAdmin;
        if (plan !== undefined) user.plan = plan;
        if (customScanLimit !== undefined) user.customScanLimit = customScanLimit;

        await user.save();
        await logActivity(updater.username, 'admin', `Updated user ${username} details`);

        res.json({ success: true, user });
    } catch (e) {
        console.error('Update user error:', e);
        res.status(500).json({ error: 'Update failed' });
    }
});

// --- Activity Logs ---

router.get('/activity-logs', requireAuth, requireAdmin, async (req, res) => {
    try {
        const logs = await Activity.find().sort({ createdAt: -1 }).limit(200);
        res.json({ success: true, logs });
    } catch (e) {
        res.status(500).json({ error: 'Failed to fetch logs' });
    }
});

// --- Chat ---

router.get('/chat-history', requireAuth, requireAdmin, async (req, res) => {
    try {
        const messages = await ChatMessage.find().sort({ createdAt: -1 }).limit(100);
        res.json({ success: true, messages });
    } catch (e) {
        res.status(500).json({ error: 'Failed to fetch chat' });
    }
});

// --- Forensic Configuration ---

const ForensicConfig = require('../models/ForensicConfig');

router.get('/forensic-config', requireAuth, requireAdmin, async (req, res) => {
    try {
        let config = await ForensicConfig.findOne({ configKey: 'main_forensic_config' });
        if (!config) {
            config = await ForensicConfig.create({ configKey: 'main_forensic_config' });
        }
        res.json({ success: true, config });
    } catch (e) {
        res.status(500).json({ error: 'Failed to fetch forensic config' });
    }
});

router.post('/forensic-config', requireAuth, requireAdmin, async (req, res) => {
    try {
        const { defaultFreeScans, planLimits } = req.body;
        const config = await ForensicConfig.findOneAndUpdate(
            { configKey: 'main_forensic_config' },
            {
                $set: {
                    defaultFreeScans: parseInt(defaultFreeScans),
                    planLimits: planLimits
                }
            },
            { new: true, upsert: true }
        );

        await logActivity(req.session.user.username, 'admin', 'Updated global forensic configuration');
        res.json({ success: true, config });
    } catch (e) {
        res.status(500).json({ error: 'Failed to update forensic config' });
    }
});

// --- Tournament Monitoring ---

router.get('/tournament/sessions', requireAuth, requireAdmin, async (req, res) => {
    try {
        const sessions = await TournamentSession.find().sort({ lastHeartbeat: -1 }).limit(100);
        res.json({ success: true, sessions });
    } catch (e) {
        res.status(500).json({ error: 'Failed to fetch tournament sessions' });
    }
});

router.get('/tournament/session/:sessionId', requireAuth, requireAdmin, async (req, res) => {
    try {
        const { sessionId } = req.params;
        const session = await TournamentSession.findOne({ sessionId });
        const alerts = await Alert.find({ sessionId }).sort({ timestamp: -1 });
        const telemetry = await Telemetry.find({ sessionId }).sort({ timestamp: -1 }).limit(50);

        res.json({ success: true, session, alerts, telemetry });
    } catch (e) {
        res.status(500).json({ error: 'Failed to fetch session details' });
    }
});

router.post('/tournament/session/close', requireAuth, requireAdmin, async (req, res) => {
    try {
        const { sessionId } = req.body;
        await TournamentSession.findOneAndUpdate({ sessionId }, { status: 'closed', endTime: new Date() });
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: 'Failed to close session' });
    }
});

router.get('/tournament/alerts/recent', requireAuth, requireAdmin, async (req, res) => {
    try {
        const alerts = await Alert.find().sort({ timestamp: -1 }).limit(50);
        res.json({ success: true, alerts });
    } catch (e) {
        res.status(500).json({ error: 'Failed to fetch alerts' });
    }
});

module.exports = router;
