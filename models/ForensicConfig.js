const mongoose = require('mongoose');

const forensicConfigSchema = new mongoose.Schema({
    configKey: {
        type: String,
        default: 'main_forensic_config',
        unique: true
    },
    defaultFreeScans: {
        type: Number,
        default: 2
    },
    planLimits: {
        type: Map,
        of: Number,
        default: {
            'free': 2,
            'community': 5,
            'basic': 10,
            'pro': 50,
            'premium': 1000000 // Infinity substitute for JSON safety
        }
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

forensicConfigSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.models.ForensicConfig || mongoose.model('ForensicConfig', forensicConfigSchema);
