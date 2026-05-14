const express = require('express');
const router = express.Router();
const workerService = require('../src/services/discord/worker');

// Middleware to ensure user is logged in
router.use((req, res, next) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
    next();
});

router.post('/cleanup', async (req, res) => {
    const { token, guildId, options } = req.body;
    try {
        const results = await workerService.cleanupManagement(token, guildId, options);
        res.json({ success: true, results });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/respond', async (req, res) => {
    const { token, channelId, userId, intensity } = req.body;
    try {
        // Run in background to avoid timeout
        workerService.autoResponder(token, channelId, userId, intensity);
        res.json({ success: true, message: "Response task initiated." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
