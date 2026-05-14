const express = require('express');
const router = express.Router();
const { DiscordAutomation, VanityGuard } = require('../src/services/discord/automation');

// Note: In server.js, we might need to handle the fact that automation.ts is TS.
// Since the project uses next and custom server, we might need to use ts-node or just use JS for the route logic.
// I'll write this in JS for compatibility with the current server.js structure.

router.post('/humanize', async (req, res) => {
    const { token, displayName, bio, pronouns, avatar, hypesquadHouse } = req.body;
    if (!token) return res.status(400).json({ error: 'Token is required' });

    try {
        const result = await DiscordAutomation.humanize({
            token, displayName, bio, pronouns, avatar, hypesquadHouse
        });
        res.json(result);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

router.post('/join', async (req, res) => {
    const { token, inviteCode } = req.body;
    if (!token || !inviteCode) return res.status(400).json({ error: 'Token and Invite Code are required' });

    try {
        const result = await DiscordAutomation.joinServer(token, inviteCode);
        res.json(result);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

router.post('/vanity/start', async (req, res) => {
    const { token, targetGuildId, successWebhook } = req.body;
    if (!token || !targetGuildId) return res.status(400).json({ error: 'Token and Target Guild ID are required' });

    try {
        VanityGuard.start(token, targetGuildId, successWebhook);
        res.json({ success: true, message: 'Vanity Guard started' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

router.get('/online/stats', (req, res) => {
    res.json({ count: DiscordAutomation.getActiveCount() });
});

router.post('/online/update-presence', async (req, res) => {
    const { tokens, status } = req.body;
    if (!tokens || !Array.isArray(tokens)) return res.status(400).json({ error: 'Tokens array is required' });

    try {
        await DiscordAutomation.updatePresence(tokens, status);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

router.post('/online', async (req, res) => {
    const { tokens, status } = req.body;
    if (!tokens || !Array.isArray(tokens)) return res.status(400).json({ error: 'Tokens array is required' });

    try {
        const results = await DiscordAutomation.multiOnliner(tokens, status || 'online');
        res.json({ results });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

module.exports = router;
