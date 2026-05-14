const express = require('express');
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
require('dotenv').config(); // Load env vars first

// FIX: Force Node.js to use Google DNS to resolve MongoDB Atlas SRV records
// This fixes the "querySrv ECONNREFUSED" error caused by some local ISPs/Routers
const dns = require('dns');
try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
    console.log('✅ Applied DNS workaround (using 8.8.8.8)');
} catch (e) {
    console.warn('⚠️ Could not set DNS servers:', e.message);
}
const passport = require('./config/passport');
const { generateNetworkFingerprint, checkNetworkFingerprint } = require('./middlewares/fingerprint');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bodyParser = require('body-parser');
const path = require('path');


// Port Models (ensure they are registered)
const User = require('./models/User');

// Add other models here if they are not auto-loaded by usages

// Initialize Next.js
const dev = process.env.NODE_ENV !== 'production';
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();

const PORT = process.env.PORT || 3000;

nextApp.prepare().then(async () => {
    // Ensure data directory exists (if still needed for other purposes)
    const fs = require('fs');
    if (!fs.existsSync(path.join(__dirname, 'data'))) {
        fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
    }

    const app = express();
    app.set('trust proxy', 1); // Trust Render/Cloudflare proxies
    const server = createServer(app);
    const io = socketIo(server);
    app.set('io', io);

    // Database Connection
    let dbClient = null;
    try {
        console.log('Connecting to MongoDB...');
        const m = await mongoose.connect(process.env.MONGODB_URI, {
            bufferCommands: true,
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 20000,
        });
        console.log('✅ MongoDB connected');
        dbClient = m.connection.getClient();
        await initializeAdmin();
    } catch (err) {
        console.error('❌ MongoDB connection error:', err);
        console.warn('⚠️ Falling back to MemoryStore for sessions');
    }

    // Middleware
    app.use(bodyParser.json({ limit: '50mb' }));
    app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

    // Global Request Logger (stdout for hosting)
    app.use((req, res, next) => {
        if (process.env.NODE_ENV !== 'production') {
            console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
        }
        next();
    });

    if (!process.env.SESSION_SECRET) {
        console.warn('⚠️ SESSION_SECRET is not set. Using default for dev.');
    }

    const sessionConfig = {
        secret: process.env.SESSION_SECRET || 'dev-secret-key',
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 24 * 60 * 60 * 1000
        }
    };

    if (dbClient) {
        sessionConfig.store = MongoStore.create({
            client: dbClient,
            collectionName: 'sentinel_sessions', // Avoid conflict with existing 'sessions' collection
            autoRemove: 'native'
        });
    }

    const sessionMiddleware = session(sessionConfig);
    app.use(sessionMiddleware);
    app.use(passport.initialize());
    app.use(passport.session());
    app.use(checkNetworkFingerprint);

    // --- Socket.IO Logic (Ported from Site 1) ---
    const connectedUsers = new Map();

    io.on('connection', (socket) => {
        console.log('User connected to chat:', socket.id);

        socket.on('join-chat', async (data) => {
            const { username, userType } = data;
            socket.username = username;
            socket.userType = userType;
            connectedUsers.set(username, socket);
            console.log(`${username} (${userType}) joined chat`);

            // Notify admins
            connectedUsers.forEach((userSocket) => {
                if (userSocket.userType === 'admin') {
                    userSocket.emit('user-online', { username, userType });
                }
            });
        });

        socket.on('chat_message', async (data) => {
            // Placeholder for chat logic - needs full porting of ChatMessage model usage
            // For now, implementing basic relay
            try {
                const { text, senderId, senderName, senderType } = data;
                console.log(`Chat message from ${senderName}: ${text}`);

                // Logic to find receiver... (Simulated logic from original)
                let receiverUsername = null;
                if (senderType === 'client') {
                    const adminSocket = Array.from(connectedUsers.values()).find(s => s.userType === 'admin');
                    receiverUsername = adminSocket ? adminSocket.username : 'admin';
                } else {
                    receiverUsername = data.receiverUsername || senderId;
                }

                // Emit to sender
                socket.emit('chat_message', {
                    text, senderId, senderName, senderType, timestamp: new Date()
                });

                // Emit to receiver
                if (senderType === 'client') {
                    // To all admins
                    connectedUsers.forEach((userSocket) => {
                        if (userSocket.userType === 'admin' && userSocket.id !== socket.id) {
                            userSocket.emit('chat_message', { text, senderId, senderName, senderType, timestamp: new Date() });
                        }
                    });
                } else {
                    const clientSocket = connectedUsers.get(receiverUsername);
                    if (clientSocket && clientSocket.id !== socket.id) {
                        clientSocket.emit('admin_message', { text, senderId: socket.username, senderName: socket.username, senderType: 'admin', timestamp: new Date() });
                    }
                }
            } catch (e) {
                console.error(e);
            }
        });

        socket.on('disconnect', () => {
            if (socket.username) {
                connectedUsers.delete(socket.username);
                // Notify admins
                connectedUsers.forEach((userSocket) => {
                    if (userSocket.userType === 'admin') userSocket.emit('user-offline', { username: socket.username });
                });
            }
        });
    });

    // --- Backend Routes ---

    // Discord Auth Routes
    app.get('/auth/discord', passport.authenticate('discord'));

    app.get('/auth/discord/callback',
        passport.authenticate('discord', { failureRedirect: '/login?error=discord_failed' }),
        async (req, res) => {
            await handleOAuthCallback(req, res, 'discord');
        }
    );

    // Google Auth Routes
    app.get('/auth/google', (req, res, next) => {
        if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
            return res.redirect('/login?error=google_not_configured');
        }
        const state = req.query.referralCode ? JSON.stringify({ referralCode: req.query.referralCode }) : undefined;
        passport.authenticate('google', { scope: ['profile', 'email'], state })(req, res, next);
    });

    app.get('/auth/google/callback', (req, res, next) => {
        if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
            return res.redirect('/login?error=google_not_configured');
        }
        passport.authenticate('google', { failureRedirect: '/login?error=google_failed' })(req, res, () => {
            handleOAuthCallback(req, res, 'google');
        });
    });

    async function handleOAuthCallback(req, res, provider) {
        try {
            const user = await User.findById(req.user._id);
            const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;

            req.session.user = {
                username: user.username,
                isAdmin: user.isAdmin,
                isSuperAdmin: user.isSuperAdmin,
                isOwner: user.isOwner,
                googleVerified: user.googleVerified
            };
            req.session.userId = user._id;

            if (!user.isAdmin && !user.isOwner && !user.networkFingerprint) {
                const { generateNetworkFingerprint } = require('./middlewares/fingerprint');
                user.networkFingerprint = generateNetworkFingerprint(req);
                user.fingerprintLockedAt = new Date();
                await user.save();
            }

            const Activity = require('./models/Activity');
            await Activity.create({
                username: user.username,
                type: `${provider}-auth`,
                description: `Authenticated via ${provider.charAt(0).toUpperCase() + provider.slice(1)} OAuth`
            });

            req.session.save((err) => {
                if (err) return res.redirect('/login?error=session_error');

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

                if (isAdminRole) {
                    res.redirect('/admin');
                } else {
                    res.redirect('/dashboard');
                }
            });
        } catch (error) {
            console.error(`${provider} callback error:`, error);
            res.redirect(`/login?error=${provider}_callback_failed`);
        }
    }




    // Mount ported routes
    app.use('/api/main', require('./routes/auth'));
    app.use('/api/admin', require('./routes/admin'));
    app.use('/api', require('./routes/user'));
    app.use('/api/report', require('./routes/report'));
    app.use('/api/docs', require('./routes/docs'));
    app.use('/api/discord', require('./routes/discord'));
    app.use('/api/core', require('./routes/core-tasks'));

    // SentinelAC Endpoints
    app.use('/api', require('./routes/scan'));
    app.use('/api', require('./routes/telemetry'));


    // Cloudinary Upload Route (New)
    const multer = require('multer');
    const { CloudinaryStorage } = require('multer-storage-cloudinary');
    const cloudinary = require('cloudinary').v2;

    // Configure Cloudinary (Requires env vars)
    if (process.env.CLOUDINARY_CLOUD_NAME) {
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET
        });

        const storage = new CloudinaryStorage({
            cloudinary: cloudinary,
            params: {
                folder: 'merged_site_uploads',
                allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
            },
        });
        const upload = multer({
            storage: storage,
            limits: { fileSize: 50 * 1024 * 1024 } // 50MB
        });

        app.post('/api/upload', (req, res) => {
            upload.single('image')(req, res, (err) => {
                if (err) {
                    console.error('Cloudinary Upload Error:', err);
                    return res.status(500).json({ error: 'Image upload failed: ' + err.message });
                }
                if (req.file && req.file.path) {
                    res.json({ url: req.file.path });
                } else {
                    res.status(400).json({ error: 'No file uploaded or upload failed' });
                }
            });
        });
        console.log('✅ Cloudinary upload route configured at /api/upload');
    } else {
        console.warn('⚠️ Cloudinary config missing (CLOUDINARY_CLOUD_NAME). Uploads disabled.');
        console.log('Using: CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME);
    }

    // Next.js Handling (Catch-all)
    app.all('*', (req, res) => {
        return handle(req, res);
    });

    server.listen(PORT, (err) => {
        if (err) throw err;
        console.log(`> Server ready on port ${PORT} (${process.env.NODE_ENV || 'development'} mode)`);
    });

    async function initializeAdmin() {
        try {
            const adminExists = await User.findOne({ username: 'admin' });
            if (!adminExists) {
                const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
                await User.create({
                    username: 'admin',
                    password: adminPassword,
                    isAdmin: true,
                    isSuperAdmin: true,
                    isOwner: true,
                    isLimitedAdmin: false,
                    whitelisted: true,
                    adminLevel: 'super',
                    accountType: 'ADMIN'
                });
                console.log('✅ Admin user created (username: admin)');
            } else {
                console.log('✅ Admin user already exists');
            }
        } catch (error) {
            console.error('⚠️ Error creating admin:', error.message);
        }
    }
});
