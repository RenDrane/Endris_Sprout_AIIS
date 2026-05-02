// Stores every moisture reading sent from Arduino
const mongoose = require('mongoose');

const SensorReadingSchema = new mongoose.Schema({
    // Raw analog value from Arduino (0–1023)
    raw: {
        type: Number,
        required: true,
    },

    // Mapped moisture percentage (0–100)
    moisture: {
        type: Number,
        required: true,
    },

    // Human-readable status label
    status: {
        type: String,
        required: true,
    },

    // Clerk user ID — links reading to a user (populated in Phase 5)
    // Optional for now so the system works before auth is added
    userId: {
        type: String,
        default: 'anonymous',
    },

    // Auto-set timestamp — used for time-series graphs
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('SensorReading', SensorReadingSchema);