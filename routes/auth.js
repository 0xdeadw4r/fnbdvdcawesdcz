const express = require('express');
const router = express.Router();
const User = require('../models/User');
const speakeasy = require('speakeasy');
const { generateNetworkFingerprint } = require('../middleware/fingerprint');

// Helper to log activity
const logActivity = async (username, type, details) => {
    try {
        const Activity = require('../models/Activity');
        await Activity.create({ username, type, description: details });
    } catch (err) {
        console.error('Activity log error:', err.message);
    }
};

// Login API
router.post('/login', async (req, res) => {
    const { username, password, token } = req.body;
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    try {
        // Find user by username OR email
        const user = await User.findOne({
            $or: [
                { username: username.toLowerCase() },
                { email: username.toLowerCase() }
            ]
        });

        if (!user) {
            return res.status(401).json({ error: 'Invalid email/username or password' });
        }

        if (user.password !== password) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        // 2FA check
        if (user.twoFactorEnabled) {
            if (!token) {
                return res.status(200).json({ requires2FA: true, message: '2FA code required' });
            }

            const verified = speakeasy.totp.verify({
                secret: user.twoFactorSecret,
                encoding: 'base32',
                token: token,
                window: 2
            });

            if (!verified) {
                return res.status(401).json({ error: 'Invalid 2FA code' });
            }
        }

        // Set session
        req.session.userId = user._id;
        req.session.user = {
            username: user.username,
            isAdmin: user.isAdmin,
            isSuperAdmin: user.isSuperAdmin,
            isOwner: user.isOwner,
            isLimitedAdmin: user.isLimitedAdmin,
            adminLevel: user.adminLevel,
            permissions: user.permissions || []
        };

        // Network Fingerprint
        if (!user.isAdmin && !user.isOwner && !user.networkFingerprint) {
            user.networkFingerprint = generateNetworkFingerprint(req);
            user.fingerprintLockedAt = new Date();
            await user.save();
        }

        user.lastLoginAt = new Date();
        user.lastLoginIP = ip;
        await user.save();

        await logActivity(user.username, 'login', `Logged in from IP: ${ip}`);

        req.session.save((err) => {
            if (err) return res.status(500).json({ error: 'Session error' });

            const isAdminRole = user.isAdmin || user.isSuperAdmin || user.isOwner;
            res.cookie('auth_session', JSON.stringify({
                userId: user._id.toString(),
                username: user.username,
                role: isAdminRole ? 'admin' : 'user'
            }), {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 24 * 60 * 60 * 1000
            });

            res.json({
                success: true,
                username: user.username,
                isAdmin: user.isAdmin,
                isSuperAdmin: user.isSuperAdmin,
                isOwner: user.isOwner,
                redirect: isAdminRole ? '/admin' : '/dashboard'
            });
        });

    } catch (error) {
        console.error('[Auth] Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Register API
router.post('/register', async (req, res) => {
    const { username, password, email, fullName } = req.body;

    try {
        const existing = await User.findOne({ username: username.toLowerCase() });
        if (existing) return res.status(400).json({ error: 'Username already exists' });

        if (email) {
            const existingEmail = await User.findOne({ email: email.toLowerCase() });
            if (existingEmail) return res.status(400).json({ error: 'Email already registered. Please login.' });
        }

        await User.create({
            username: username.toLowerCase(),
            password: password,
            email: email ? email.toLowerCase() : null,
            fullName: fullName || null,
            isAdmin: false,
            isSuperAdmin: false,
            isOwner: false,
            isLimitedAdmin: false,
            adminLevel: 'none',
            whitelisted: true,
            accountType: 'USER'
        });

        await logActivity(username.toLowerCase(), 'registration', `New account created`);

        res.json({ success: true, message: 'Registration successful' });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Logout API
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// Get current user info
router.get('/me', async (req, res) => {
    if (!req.session.userId) return res.status(200).json({ isLoggedIn: false });

    try {
        const user = await User.findById(req.session.userId);
        if (user) {
            res.json({
                isLoggedIn: true,
                user: {
                    username: user.username,
                    isAdmin: user.isAdmin,
                    isSuperAdmin: user.isSuperAdmin,
                    isOwner: user.isOwner,
                    isLimitedAdmin: user.isLimitedAdmin,
                    adminLevel: user.adminLevel,
                    permissions: user.permissions || [],
                    googleVerified: user.googleVerified,
                    fullName: user.fullName,
                    email: user.email
                }
            });
        } else {
            res.json({ isLoggedIn: false });
        }
    } catch (err) {
        res.json({ isLoggedIn: false });
    }
});

// Change password API
router.post('/change-password', async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
    }

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Current and new passwords are required' });
    }

    try {
        const user = await User.findById(req.session.userId);
        if (!user || user.password !== currentPassword) {
            return res.status(401).json({ error: 'Invalid current password' });
        }

        user.password = newPassword;
        await user.save();

        res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to change password' });
    }
});

module.exports = router;
