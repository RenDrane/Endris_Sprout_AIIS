require('dotenv').config();

const express            = require('express');
const mongoose           = require('mongoose');
const cors               = require('cors');
const sensorRoutes       = require('./routes/sensorRoutes');
const chatRoutes         = require('./routes/chatRoutes');
const { requireAuth }    = require('./middleware/auth');       // ← ADD
const { startSerialReader } = require('./serial/serialReader');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'DELETE'],



}));
app.use(express.json());

// ── Health check is public ────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── All other routes require auth ─────────────────────────────
app.use('/api', requireAuth, sensorRoutes);
app.use('/api', requireAuth, chatRoutes);

app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log('[MongoDB] Connected');
        startSerialReader();
        app.listen(PORT, () => {
            console.log(`[Server] Running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('[MongoDB] Connection failed:', err.message);
        process.exit(1);
    });