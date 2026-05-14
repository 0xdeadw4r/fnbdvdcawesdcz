const express = require('express');
const router = express.Router();

// POST /api/report/token - Decommissioned
router.post('/token', async (req, res) => {
    res.json({ success: true, message: 'Feature decommissioned' });
});

module.exports = router;
