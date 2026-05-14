const mongoose = require('mongoose');

const systemSettingSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    value: mongoose.Schema.Types.Mixed,
    description: String,
    updatedAt: { type: Date, default: Date.now }
});

let SystemSetting;
try {
    SystemSetting = mongoose.model('SystemSetting');
} catch (e) {
    SystemSetting = mongoose.model('SystemSetting', systemSettingSchema);
}
module.exports = SystemSetting;
