// Endpoints:
//   POST /api/sensor-data       — manually insert a reading (testing)
//   GET  /api/moisture-history  — fetch recent readings for frontend charts
const express       = require('express');
const router        = express.Router();
const SensorReading = require('../models/SensorReading');

// ── POST /api/sensor-data ─────────────────────────────────────
// Allows manual insertion of a reading (useful for testing
// without Arduino connected, or future WiFi sensors)
router.post('/sensor-data', async (req, res) => {
    try {
        const { raw, moisture, status, userId } = req.body;

        if (moisture === undefined || !status) {
            return res.status(400).json({ error: 'moisture and status are required' });
        }

        const reading = new SensorReading({
            raw:      raw ?? 0,
            moisture,
            status,
            userId:   userId ?? 'anonymous',
        });

        await reading.save();
        res.status(201).json({ message: 'Reading saved', data: reading });

    } catch (err) {
        console.error('[POST /sensor-data]', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── GET /api/moisture-history ─────────────────────────────────
// Returns the last N readings sorted oldest → newest
// Frontend polls this endpoint every few seconds
// Query params:
//   ?limit=50      (default 50, max 200)
//   ?userId=xxx    (filter by user — used after Phase 5)
router.get('/moisture-history', async (req, res) => {
    try {
        const limit  = Math.min(parseInt(req.query.limit) || 50, 200);
        const userId = req.query.userId || 'anonymous';

        const readings = await SensorReading
            .find({ userId })
            .sort({ createdAt: -1 }) // Newest first
            .limit(limit)
            .lean();                 // .lean() returns plain JS objects (faster)

        // Reverse so chart renders left → right chronologically
        res.json(readings.reverse());

    } catch (err) {
        console.error('[GET /moisture-history]', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── GET /api/latest-reading ───────────────────────────────────
// Returns only the single most recent reading
// Used by the dashboard status card
router.get('/latest-reading', async (req, res) => {
    try {
        const userId = req.query.userId || 'anonymous';

        const reading = await SensorReading
            .findOne({ userId })
            .sort({ createdAt: -1 })
            .lean();

        if (!reading) {
            return res.status(404).json({ error: 'No readings found' });
        }

        res.json(reading);

    } catch (err) {
        console.error('[GET /latest-reading]', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;