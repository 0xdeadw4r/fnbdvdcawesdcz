const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    createdBy: {
        type: String, // Username of the account that generated this session
        required: true,
        index: true
    },
    name: {
        type: String,
        default: '' // User-defined session name (e.g. "Test #4", "Suspicious Player")
    },
    status: {
        type: String,
        enum: ['pending', 'active', 'completed', 'flagged', 'expired'],
        default: 'pending' // pending -> waiting for C++ agent to connect
    },
    sessionMode: {
        type: String,
        enum: ['forensic', 'tournament'],
        default: 'forensic'
    },
    allowedApps: {
        type: [{
            name: { type: String, required: true },
            expiresAt: { type: Date, required: true }
        }],
        default: [] // List of approved executables with expiry timestamps
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date
    },

    // The massive forensic JSON payload submitted by the C++ agent
    logData: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
});

// Avoid OverwriteModelError if the code hot-reloads
module.exports = mongoose.models.Session || mongoose.model('Session', sessionSchema);
