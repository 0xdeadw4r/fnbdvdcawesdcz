const mongoose = require('mongoose');

const tournamentSessionSchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'closed', 'flagged'],
        default: 'active'
    },
    gameName: {
        type: String,
        default: 'Unknown'
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: {
        type: Date,
        default: null
    },
    riskScore: {
        type: Number,
        default: 0
    },
    riskScoreHistory: [{
        score: Number,
        reason: String,
        timestamp: { type: Date, default: Date.now }
    }],
    environmentInfo: {
        osVersion: String,
        isWatchdogRunning: { type: Boolean, default: false },
        integrityStatus: { type: String, default: 'Pending' },
        kernelMonitorActive: { type: Boolean, default: false }
    },
    lastHeartbeat: {
        type: Date,
        default: Date.now
    },
    liveProcesses: [{
        pid: Number,
        name: String,
        approved: Boolean,
        startTime: { type: Date, default: Date.now }
    }],
    liveOverlays: [{
        name: String,
        detectedAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

module.exports = mongoose.models.TournamentSession || mongoose.model('TournamentSession', tournamentSessionSchema);
