// ─────────────────────────────────────────────────────────────
// Reads JSON lines from Arduino over USB serial
// Saves each reading to MongoDB automatically
// ─────────────────────────────────────────────────────────────
const { SerialPort }  = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const SensorReading   = require('../models/SensorReading');

function startSerialReader() {
    const port = new SerialPort({
        path: process.env.SERIAL_PORT,   // e.g. /dev/ttyACM0 or COM3
        baudRate: parseInt(process.env.SERIAL_BAUD), // Must match Arduino (9600)
        autoOpen: false, // We open manually so we can handle errors cleanly
    });

    // ReadlineParser splits the serial stream on newline (\n)
    // This matches our Arduino Serial.println() output
    const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

    port.open((err) => {
        if (err) {
            console.error('[Serial] Failed to open port:', err.message);
            console.warn('[Serial] Running without Arduino — manual POST still works');
            return;
        }
        console.log(`[Serial] Connected on ${process.env.SERIAL_PORT}`);
    });

    // Fires every time a complete line arrives from Arduino
    parser.on('data', async (line) => {
        try {
            const trimmed = line.trim();

            // Skip empty lines or non-JSON garbage
            if (!trimmed.startsWith('{')) return;

            const parsed = JSON.parse(trimmed);

            // Validate expected fields before saving
            if (
                typeof parsed.raw      !== 'number' ||
                typeof parsed.moisture !== 'number' ||
                typeof parsed.status   !== 'string'
            ) {
                console.warn('[Serial] Unexpected JSON shape:', parsed);
                return;
            }

            // Save to MongoDB
            const reading = new SensorReading({
                raw:      parsed.raw,
                moisture: parsed.moisture,
                status:   parsed.status,
                userId:   process.env.DEFAULT_USER_ID || 'anonymous',
            });

            await reading.save();
            console.log(`[Serial] Saved → moisture: ${parsed.moisture}% | ${parsed.status}`);

        } catch (err) {
            // Ignore malformed lines — Arduino sometimes sends garbage on startup
            console.warn('[Serial] Parse error (ignored):', err.message);
        }
    });

    port.on('error', (err) => {
        console.error('[Serial] Port error:', err.message);
    });

    port.on('close', () => {
        console.warn('[Serial] Port closed. Reconnecting in 5s...');
        setTimeout(startSerialReader, 5000); // Auto-reconnect
    });
}

module.exports = { startSerialReader };