const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    houseNumber: String,
    locality: String,
    landmark: String,
    city: String,
    state: String,
    pincode: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

let Address;
try {
    Address = mongoose.model('Address');
} catch (e) {
    Address = mongoose.model('Address', addressSchema);
}
module.exports = Address;
