const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

// Avoid OverwriteModelError
module.exports = mongoose.models.Activity || mongoose.model('Activity', activitySchema);
