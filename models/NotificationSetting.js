const mongoose = require('mongoose');

const notificationSettingSchema = new mongoose.Schema({
    enabled: {
        type: Boolean,
        default: true
    },
    mode: {
        type: String,
        enum: ['real', 'fake', 'mixed'],
        default: 'fake'
    },
    fakeMessages: {
        type: [String],
        default: [
            "Someone from {city} just bought {product}!",
            "New purchase: {product} by a user in {city}!",
            "Flash Sale alert! {product} just redeemed with credits.",
            "Welcome our newest user from {city}!"
        ]
    },
    cities: {
        type: [String],
        default: ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad"]
    },
    interval: {
        type: Number,
        default: 30 // seconds
    },
    displayDuration: {
        type: Number,
        default: 5 // seconds
    }
}, { timestamps: true });

const NotificationSetting = mongoose.models.NotificationSetting || mongoose.model('NotificationSetting', notificationSettingSchema);
module.exports = NotificationSetting;
