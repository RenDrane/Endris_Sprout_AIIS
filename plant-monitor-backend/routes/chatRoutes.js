// ─────────────────────────────────────────────────────────────
// Chat Routes — POST /api/chat, GET /api/chat/history
// Full OpenAI integration with MongoDB context
// ─────────────────────────────────────────────────────────────
const express        = require('express');
const router         = express.Router();
const ChatLog        = require('../models/ChatLog');
const SensorReading  = require('../models/SensorReading');
const { getAIResponse } = require('../services/aiService');

// ── POST /api/chat ─────────────────────────────────────────────
router.post('/chat', async (req, res) => {
    try {
        const { content, plantType } = req.body;

        // userId comes from Clerk auth middleware (req.userId)
        // Falls back to body if middleware not active
        const userId = req.userId || req.body.userId || 'anonymous';

        if (!content?.trim()) {
            return res.status(400).json({ error: 'content is required' });
        }

        const resolvedPlant = plantType || 'unknown';

        // ── 1. Fetch latest moisture reading for this user ────────
        // Injected into AI system prompt for context-aware replies
        let moistureLevel = null;
        try {
            const latest = await SensorReading
                .findOne({ userId })
                .sort({ createdAt: -1 })
                .lean();
            if (latest) moistureLevel = latest.moisture;
        } catch {
            // Non-fatal — AI works without moisture data
        }

        // ── 2. Fetch recent chat history for context ──────────────
        const contextLimit = parseInt(process.env.AI_CONTEXT_LIMIT) || 10;
        const history = await ChatLog
            .find({ userId })
            .sort({ createdAt: -1 })
            .limit(contextLimit)
            .lean();

        // Reverse to chronological order for OpenAI
        const chronologicalHistory = history.reverse();

        // ── 3. Save user message to MongoDB ──────────────────────
        await ChatLog.create({
            userId,
            role:      'user',
            content:   content.trim(),
            plantType: resolvedPlant,
        });

        // ── 4. Call OpenAI ────────────────────────────────────────
        let reply;
        try {
            reply = await getAIResponse({
                history:      chronologicalHistory,
                userMessage:  content.trim(),
                plantType:    resolvedPlant,
                moistureLevel,
            });
        } catch (aiErr) {
            console.error('[AI] OpenAI call failed:', aiErr.message);

            // Graceful fallback — don't crash the whole endpoint
            reply = `I'm having trouble connecting to my AI brain right now. ` +
                `Your ${resolvedPlant} currently has ${moistureLevel ?? 'unknown'}% ` +
                `moisture. Please try again in a moment.`;
        }

        // ── 5. Save AI reply to MongoDB ───────────────────────────
        await ChatLog.create({
            userId,
            role:      'assistant',
            content:   reply,
            plantType: resolvedPlant,
        });

        res.json({
            reply,
            context: {
                plantType:    resolvedPlant,
                moistureLevel,
            },
        });

    } catch (err) {
        console.error('[POST /chat]', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── GET /api/chat/history ──────────────────────────────────────
router.get('/chat/history', async (req, res) => {
    try {
        const userId = req.userId || req.query.userId || 'anonymous';
        const limit  = Math.min(parseInt(req.query.limit) || 30, 100);

        const logs = await ChatLog
            .find({ userId })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        res.json(logs.reverse());

    } catch (err) {
        console.error('[GET /chat/history]', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

// ── DELETE /api/chat/history ───────────────────────────────────
// Lets user clear their conversation history
router.delete('/chat/history', async (req, res) => {
    try {
        const userId = req.userId || req.query.userId || 'anonymous';
        await ChatLog.deleteMany({ userId });
        res.json({ message: 'Chat history cleared' });
    } catch (err) {
        console.error('[DELETE /chat/history]', err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;