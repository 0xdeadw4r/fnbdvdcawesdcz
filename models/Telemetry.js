const mongoose = require('mongoose');

const telemetrySchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        index: true
    },
    eventType: {
        type: String,
        enum: ['heartbeat', 'process_list', 'service_list', 'environment_snapshot'],
        required: true
    },
    payload: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

telemetrySchema.index({ sessionId: 1, timestamp: -1 });

module.exports = mongoose.models.Telemetry || mongoose.model('Telemetry', telemetrySchema);
