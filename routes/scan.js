const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const TournamentSession = require('../models/TournamentSession');
const User = require('../models/User');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const ASSETS_DIR = path.join(__dirname, '../assets');
const MASTER_EXE = path.join(ASSETS_DIR, ".p9th.exe");
const BUILDER_SCRIPT = path.join(ASSETS_DIR, "session_builder.py");
const PYTHON_PATH = process.platform === "win32" ? "python" : "python3";
const BASE_DIR = ASSETS_DIR; // Use assets dir for temp file generation

const ForensicConfig = require('../models/ForensicConfig');

// Helper to check authentication
function isAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    }
    return res.status(401).json({ error: 'Unauthorized' });
}

// POST /api/scan/generate - Called by the user on the dashboard
router.post('/scan/generate', isAuthenticated, async (req, res) => {
    try {
        const username = req.session.user.username;
        const user = await User.findOne({ username });
        const { sessionMode = 'forensic', allowedApps = [], emulatorPacks = [] } = req.body;

        // Emulator definitions
        const emulatorExes = {
            'bluestacks': ['hd-player.exe', 'bluestacks.exe', 'bstksvc.exe', 'hd-multiinstance.exe', 'bridgecommunication.exe'],
            'msi': ['hd-player.exe', 'msiappplayer.exe', 'bstksvc.exe', 'bridgecommunication.exe'],
            'memu': ['memu.exe', 'memuconsole.exe', 'memuservice.exe', 'memuheadless.exe'],
            'ldplayer': ['dnplayer.exe', 'ldvboxheadless.exe', 'ldvboxsvc.exe', 'ldboxheadless.exe']
        };

        // Combine manual allowed apps and emulator packs
        const allAllowedAppNames = [...new Set([
            ...(allowedApps || []),
            ...(emulatorPacks || []).flatMap(pack => emulatorExes[pack] || [])
        ])];

        // Fetch global forensic config
        let config = await ForensicConfig.findOne({ configKey: 'main_forensic_config' });
        if (!config) config = await ForensicConfig.create({ configKey: 'main_forensic_config' });

        const isPaid = user && (user.isAdmin || user.isSuperAdmin || user.isOwner);

        // Map plan limits from config
        let allowedLimit = config.defaultFreeScans;
        if (config.planLimits && typeof config.planLimits.get === 'function') {
            const planLimit = config.planLimits.get(user.plan);
            if (planLimit !== undefined) allowedLimit = planLimit;
        } else if (config.planLimits && config.planLimits[user.plan] !== undefined) {
            allowedLimit = config.planLimits[user.plan];
        }

        // Custom Admin overrides take precedence
        if (user.customScanLimit !== null && user.customScanLimit !== undefined) {
            allowedLimit = user.customScanLimit;
        }

        // Unlimited check
        const isUnlimited = isPaid || allowedLimit >= 1000000;

        const totalUsed = user.totalScansGenerated || 0;

        if (!isUnlimited) {
            if (totalUsed >= allowedLimit) {
                return res.status(403).json({
                    error: `You have reached your limit of ${allowedLimit} scans. Please contact the administrator.`,
                    limitReached: true,
                    limit: allowedLimit,
                    used: totalUsed
                });
            }
        }

        // Check Plan-Based Access limits
        if (sessionMode === 'tournament') {
            if (user.plan !== 'pro' && user.plan !== 'premium' && !isPaid) {
                return res.status(403).json({
                    error: "Tournament Watchdog requires a Pro or Premium plan. Please upgrade."
                });
            }
        } else if (sessionMode === 'forensic') {
            // Can be used by all plans, but maybe add future restrictions here
        }

        // Auto-invalidate previous pending/active sessions for this user
        await Session.updateMany(
            { createdBy: username, status: { $in: ['pending', 'active'] } },
            { status: 'expired' }
        );

        // Parse allowedApps into Expiration Objects (name, durationMinutes -> expiresAt)
        const parsedApps = allAllowedAppNames.map(app => {
            if (typeof app === 'string') {
                return { name: app, expiresAt: new Date(Date.now() + 60 * 60 * 1000) }; // Default 60 mins
            }
            if (app.name) {
                const duration = app.durationMinutes || 60;
                return { name: app.name, expiresAt: new Date(Date.now() + duration * 60 * 1000) };
            }
            return null;
        }).filter(a => a !== null);

        // Generate session
        const sessionId = Math.floor(10000000 + Math.random() * 90000000).toString();

        const newSession = await Session.create({
            sessionId: sessionId,
            createdBy: username,
            status: 'pending',
            sessionMode: sessionMode,
            allowedApps: parsedApps
        });

        // Increment persistent counter
        if (!isPaid) {
            await User.updateOne({ username }, { $inc: { totalScansGenerated: 1 } });
        }

        if (sessionMode === 'tournament') {
            await TournamentSession.create({
                sessionId: sessionId,
                userId: user._id,
                status: 'active' // Initial active state
            });
        }

        return res.status(200).json({ success: true, sessionId: newSession.sessionId });
    } catch (err) {
        console.error("[-] Error generating session:", err);
        return res.status(500).json({ error: "Could not generate session string." });
    }
});

// GET /api/scan/quota - Returns remaining scans
router.get('/scan/quota', isAuthenticated, async (req, res) => {
    try {
        const username = req.session.user.username;
        const user = await User.findOne({ username });

        let config = await ForensicConfig.findOne({ configKey: 'main_forensic_config' });
        if (!config) config = await ForensicConfig.create({ configKey: 'main_forensic_config' });

        const isPaid = user && (user.isAdmin || user.isSuperAdmin || user.isOwner);

        let allowedLimit = config.defaultFreeScans;
        if (config.planLimits && typeof config.planLimits.get === 'function') {
            const planLimit = config.planLimits.get(user.plan);
            if (planLimit !== undefined) allowedLimit = planLimit;
        } else if (config.planLimits && config.planLimits[user.plan] !== undefined) {
            allowedLimit = config.planLimits[user.plan];
        }

        if (user.customScanLimit !== null && user.customScanLimit !== undefined) {
            allowedLimit = user.customScanLimit;
        }

        const isUnlimited = isPaid || allowedLimit >= 1000000;

        if (isUnlimited) {
            return res.status(200).json({ unlimited: true });
        }

        const used = user.totalScansGenerated || 0;
        return res.status(200).json({
            unlimited: false,
            limit: allowedLimit,
            used,
            remaining: Math.max(0, allowedLimit - used)
        });
    } catch (err) {
        return res.status(500).json({ error: "Could not fetch quota." });
    }
});

// GET /api/scan/list - Fetch all sessions for the logged-in user
router.get('/scan/list', isAuthenticated, async (req, res) => {
    try {
        const sessions = await Session.find({ createdBy: req.session.user.username }).sort({ createdAt: -1 });
        return res.status(200).json(sessions);
    } catch (err) {
        return res.status(500).json({ error: "Could not list sessions." });
    }
});

// DELETE /api/scan/:sessionId - Called by the user to delete a session
router.delete('/scan/:sessionId', isAuthenticated, async (req, res) => {
    try {
        const result = await Session.findOneAndDelete({
            sessionId: req.params.sessionId,
            createdBy: req.session.user.username
        });
        if (!result) return res.status(404).json({ error: "Session not found." });
        return res.status(200).json({ success: true });
    } catch (err) {
        return res.status(500).json({ error: "Could not delete session." });
    }
});

// PUT /api/scan/:sessionId/name - Update session name
router.put('/scan/:sessionId/name', isAuthenticated, async (req, res) => {
    try {
        const { name } = req.body;
        const session = await Session.findOneAndUpdate(
            { sessionId: req.params.sessionId, createdBy: req.session.user.username },
            { name: name?.substring(0, 50) || '' }, // Limit to 50 chars
            { new: true }
        );
        if (!session) return res.status(404).json({ error: "Session not found." });
        return res.status(200).json({ success: true, name: session.name });
    } catch (err) {
        return res.status(500).json({ error: "Could not update session name." });
    }
});


// GET /api/scan/download/:sessionId - Generates and downloads the session-specific ZIP (EXE + SYS)
router.get('/scan/download/:sessionId', isAuthenticated, async (req, res) => {
    try {
        const { sessionId } = req.params;
        const session = await Session.findOne({ sessionId, createdBy: req.session.user.username });

        if (!session) {
            return res.status(404).json({ error: "Session not found." });
        }

        const archiver = require('archiver');
        const builderScriptPath = BUILDER_SCRIPT;
        const outputExeName = `.p9th_${sessionId}.exe`;
        const outputExePath = path.join(BASE_DIR, outputExeName);
        const driverPath = path.join(ASSETS_DIR, ".p9th.sys");

        console.log(`[+] Generating session-specific EXE for: ${sessionId}`);

        // Run Python builder
        const pythonProcess = spawn(PYTHON_PATH, [builderScriptPath, MASTER_EXE, sessionId], { cwd: BASE_DIR });

        let stdout = '';
        let stderr = '';

        pythonProcess.stdout.on('data', (data) => stdout += data.toString());
        pythonProcess.stderr.on('data', (data) => stderr += data.toString());

        pythonProcess.on('close', (code) => {
            console.log(`[+] session_builder.py stdout: ${stdout}`);
            if (code === 0 && fs.existsSync(outputExePath)) {
                
                // Create ZIP
                const zipName = `.p9th_${sessionId}.zip`;
                res.attachment(zipName);
                
                const archive = archiver('zip', { zlib: { level: 9 } });
                
                archive.on('error', (err) => {
                    throw err;
                });

                // Pipe archive data to the response
                archive.pipe(res);

                // Add the patched EXE
                archive.file(outputExePath, { name: '.p9th.exe' });
                
                // Add the SYS driver
                if (fs.existsSync(driverPath)) {
                    archive.file(driverPath, { name: '.p9th.sys' });
                }

                // Finalize the archive
                archive.finalize();

                // Delete temp EXE after archive is finalized (or piped)
                res.on('finish', () => {
                    fs.unlink(outputExePath, (unlinkErr) => {
                        if (unlinkErr) console.error("[-] Error deleting temp EXE:", unlinkErr);
                    });
                });

            } else {
                console.error(`[-] session_builder.py failed with code ${code}`);
                console.error(`[-] session_builder.py stderr: ${stderr}`);
                res.status(500).json({
                    error: "Failed to generate security module.",
                    details: stderr || "No error output from script."
                });
            }
        });

    } catch (err) {
        console.error("[-] Download error:", err);
        res.status(500).json({ error: "Internal server error." });
    }
});


// GET /api/scan_status/:sessionId - Used by the dashboard to view results
router.get('/scan_status/:sessionId', isAuthenticated, async (req, res) => {
    try {
        // Find the scan
        const session = await Session.findOne({ sessionId: req.params.sessionId }).lean();

        if (!session) {
            return res.status(404).json({ error: "Session ID not found." });
        }

        // Security logic: A regular user can only view their own generated scans, unless Admin
        if (session.createdBy !== req.session.user.username && !req.session.user.isAdmin && !req.session.user.isSuperAdmin && !req.session.user.isOwner) {
            return res.status(403).json({ error: "You do not have permission to view this scan." });
        }

        // For tournament mode, merge real-time telemetry from TournamentSession
        let mergedData = { ...session };
        if (session.sessionMode === 'tournament') {
            const tournamentData = await TournamentSession.findOne({ sessionId: session.sessionId }).lean();
            if (tournamentData) {
                // Merge real-time fields into the session object
                mergedData.liveProcesses = tournamentData.liveProcesses || [];
                mergedData.liveOverlays = tournamentData.liveOverlays || [];
                mergedData.riskScore = tournamentData.riskScore || 0;
                mergedData.riskScoreHistory = tournamentData.riskScoreHistory || [];
                mergedData.environmentInfo = tournamentData.environmentInfo || {};
                mergedData.lastHeartbeat = tournamentData.lastHeartbeat;
                
                // Ensure logData has findings for the eliteAlerts timeline
                if (!mergedData.logData) mergedData.logData = {};
                if (!mergedData.logData.findings) mergedData.logData.findings = {};
                
                // Fetch latest alerts for the timeline from the Alert model
                const Alert = require('../models/Alert');
                const alerts = await Alert.find({ 
                    sessionId: session.sessionId
                }).sort({ createdAt: -1 }).limit(50).lean();
                
                mergedData.logData.findings.eliteAlerts = alerts.map(a => ({
                    category: a.category,
                    details: a.details,
                    severity: a.severity,
                    timestamp: a.createdAt
                }));
            }
        }

        return res.status(200).json(mergedData);
    } catch (err) {
        return res.status(500).json({ error: "Database lookup failed." });
    }
});


// ----------------------------------------------------
// C++ NATIVE AGENT ROUTES (WinHTTP)
// ----------------------------------------------------

// GET /api/verify_session/:sessionId - Agent pre-scan lock check
router.get('/verify_session/:sessionId', async (req, res) => {
    try {
        console.log(`[?] Verifying session ID: "${req.params.sessionId}"`);
        const session = await Session.findOne({ sessionId: req.params.sessionId });
        if (!session) {
            return res.status(404).json({ valid: false, reason: "Session ID does not exist." });
        }

        // Check for TTL (15 minutes)
        const ageInMinutes = (new Date() - session.createdAt) / (1000 * 60);
        if (ageInMinutes > 15) {
            session.status = 'expired';
            await session.save();
            return res.status(403).json({ valid: false, reason: "Session ID has expired (15m limit)." });
        }

        if (session.status === 'completed' || session.status === 'flagged' || session.status === 'expired') {
            return res.status(403).json({ valid: false, reason: `Session ID is ${session.status}.` });
        }

        // Technically, mark it 'active' so no other agent can double-use it
        session.status = 'active';
        await session.save();

        // Convert the mongoose array of objects to a clean array before sending
        const formattedAllowedApps = (session.allowedApps || []).map(app => ({
            name: app.name,
            expiresAt: app.expiresAt ? app.expiresAt.getTime() : (Date.now() + 3600000) // Send Epoch Time for C++ Watchdog
        }));

        return res.status(200).json({
            valid: true,
            message: "Session authenticated. Proceed with execution.",
            sessionMode: session.sessionMode,
            allowedApps: formattedAllowedApps
        });
    } catch (err) {
        return res.status(500).json({ valid: false, reason: "Server verification failed." });
    }
});

// POST /api/submit_scan - Agent posts the massive forensic JSON payload
router.post('/submit_scan', async (req, res) => {
    try {
        const payload = req.body;
        if (!payload || !payload.sessionId) {
            return res.status(400).json({ error: "Missing sessionId in payload." });
        }

        const sessionId = payload.sessionId;
        console.log(`[+] Received Forensic Payload for Session ID: ${sessionId}`);

        // Update the MongoDB document
        const session = await Session.findOne({ sessionId: sessionId });
        if (!session) {
            return res.status(404).json({ error: "Invalid Session ID. Ingestion Refused." });
        }

        // Write the forensic data into the DB
        session.logData = payload;

        // Basic heuristic: if BAM had traces, mark flagged. Otherwise completed.
        // We'll calculate total numbers in the frontend, but we can set a rough status here.
        session.status = (payload.findings && payload.findings.bamTraces && payload.findings.bamTraces.length > 0) ? 'flagged' : 'completed';
        session.completedAt = new Date();

        // If you were using Socket.IO to live update the dashboard:
        // io.emit(`scan_update_${sessionId}`, session);

        await session.save();

        return res.status(200).json({
            success: true,
            message: "Forensic data securely ingested into MongoDB.",
        });

    } catch (err) {
        console.error("[-] Error processing scan payload:", err);
        return res.status(500).json({ error: "Internal Server Error during ingestion." });
    }
});

module.exports = router;
