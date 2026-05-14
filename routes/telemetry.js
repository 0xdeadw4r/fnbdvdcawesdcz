const express = require('express');
const router = express.Router();
const TournamentSession = require('../models/TournamentSession');
const Telemetry = require('../models/Telemetry');
const User = require('../models/User');
const Alert = require('../models/Alert');

const emitAlert = (req, alert) => {
    const io = req.app.get('io');
    if (io) {
        io.emit('tournament_alert', alert);
    }
};

// POST /api/telemetry/validate - Environment validation
router.post('/telemetry/validate', async (req, res) => {
    try {
        const { sessionId, environmentInfo } = req.body;

        let session = await TournamentSession.findOne({ sessionId });
        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        session.environmentInfo = environmentInfo;
        session.lastHeartbeat = new Date();
        await session.save();

        res.json({ success: true, message: 'Environment validated' });
    } catch (error) {
        console.error('Validation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/telemetry/heartbeat - Periodic heartbeat
router.post('/telemetry/heartbeat', async (req, res) => {
    try {
        const { sessionId } = req.body;

        const session = await TournamentSession.findOneAndUpdate(
            { sessionId },
            { lastHeartbeat: new Date() },
            { new: true }
        );

        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        // Store heartbeat in telemetry for history
        await Telemetry.create({
            sessionId,
            eventType: 'heartbeat',
            payload: { status: 'alive' }
        });

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/telemetry/event - General activity reporting
router.post('/telemetry/event', async (req, res) => {
    try {
        const { sessionId, eventType, payload } = req.body;
        const eventData = typeof payload === 'string' ? JSON.parse(payload) : payload;

        await Telemetry.create({
            sessionId,
            eventType,
            payload: eventData
        });

        // Handle LIVE state updates
        if (eventType === 'application_activity') {
            const isApproved = eventData.approved === true || eventData.status === 'approved';
            
            await TournamentSession.findOneAndUpdate(
                { sessionId },
                {
                    $addToSet: {
                        liveProcesses: {
                            pid: eventData.pid,
                            name: eventData.name || eventData.application_name,
                            approved: isApproved
                        }
                    }
                }
            );

            // If not approved, create an alert and increase risk score
            if (!isApproved) {
                const details = `Unauthorized application started: ${eventData.name || eventData.application_name} (PID: ${eventData.pid})`;
                const alert = await Alert.create({
                    sessionId,
                    category: 'Whitelisting Violation',
                    severity: 5,
                    details,
                    targetPid: eventData.pid,
                    targetName: eventData.name || eventData.application_name
                });
                emitAlert(req, alert);
                
                await TournamentSession.findOneAndUpdate(
                    { sessionId },
                    { 
                        $inc: { riskScore: 5 },
                        $push: { riskScoreHistory: { score: 5, reason: details } }
                    }
                );
            }
        } else if (eventType === 'application_exit') {
            await TournamentSession.findOneAndUpdate(
                { sessionId },
                { $pull: { liveProcesses: { pid: eventData.pid } } }
            );
        } else if (eventType === 'process_snapshot') {
            // Full sync of running processes
            await TournamentSession.findOneAndUpdate(
                { sessionId },
                { $set: { liveProcesses: eventData.processes || [] } }
            );
        } else if (eventType === 'overlay_snapshot') {
            // Full sync of active overlays
            await TournamentSession.findOneAndUpdate(
                { sessionId },
                { $set: { liveOverlays: eventData.overlays || [] } }
            );
        } else if (eventType === 'overlay_detection') {
            const details = `Stealth overlay detected: ${eventData.name}`;
            await TournamentSession.findOneAndUpdate(
                { sessionId },
                { 
                    $addToSet: { liveOverlays: { name: eventData.name } },
                    $inc: { riskScore: 20 },
                    $push: { riskScoreHistory: { score: 20, reason: details } }
                }
            );

            const alert = await Alert.create({
                sessionId,
                category: 'Overlay Detection',
                severity: 8,
                details,
                targetName: eventData.name
            });
            emitAlert(req, alert);
        } else if (eventType === 'overlay_cleared') {
            await TournamentSession.findOneAndUpdate(
                { sessionId },
                { $pull: { liveOverlays: { name: eventData.name } } }
            );
        }

        // Real-time broadcast for the live dashboard
        const io = req.app.get('io');
        if (io) {
            io.emit('session_update', { 
                sessionId, 
                type: 'telemetry', 
                eventType, 
                payload: eventData 
            });
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Telemetry event error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/telemetry/alert - High priority alerts
router.post('/telemetry/alert', async (req, res) => {
    try {
        const { sessionId, category, severity, details, targetPid, targetName } = req.body;

        const alert = await Alert.create({
            sessionId,
            category,
            severity,
            details,
            targetPid,
            targetName
        });

        emitAlert(req, alert);

        // Update session risk score and history
        let riskIncr = severity;
        if (category === 'Overlay Detection') riskIncr += 20; // Heavy penalty for stealth overlays
        if (category === 'Whitelisting Violation') riskIncr += 5;

        await TournamentSession.findOneAndUpdate(
            { sessionId },
            {
                $inc: { riskScore: riskIncr },
                $push: { riskScoreHistory: { score: riskIncr, reason: details } },
                $set: { status: riskIncr > 50 ? 'flagged' : 'active' }
            }
        );

        // Real-time broadcast for the live dashboard
        const io = req.app.get('io');
        if (io) {
            io.emit('session_update', { sessionId, type: 'alert', riskIncr, category });
        }

        res.json({ success: true, alertId: alert._id });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
