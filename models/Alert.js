const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        index: true
    },
    category: {
        type: String,
        required: true // e.g., "DKOM", "Hollowing", "UnsignedProcess"
    },
    severity: {
        type: Number,
        min: 1,
        max: 10,
        required: true
    },
    details: {
        type: String,
        required: true
    },
    targetPid: {
        type: Number,
        default: null
    },
    targetName: {
        type: String,
        default: null
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['open', 'resolved', 'ignored'],
        default: 'open'
    }
}, { timestamps: true });

module.exports = mongoose.models.Alert || mongoose.model('Alert', alertSchema);
