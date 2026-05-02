import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 8000,
});

// ── Attach Clerk session token to every request ───────────────
// The token is set by pages before making calls (see useApi hook)
export function setAuthToken(token) {
    if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete api.defaults.headers.common['Authorization'];
    }
}

// ── Sensor endpoints ──────────────────────────────────────────
export const getLatestReading    = (userId) =>
    api.get('/latest-reading', { params: { userId } });

export const getMoistureHistory  = (userId, limit = 50) =>
    api.get('/moisture-history', { params: { userId, limit } });

export const postSensorData      = (data) =>
    api.post('/sensor-data', data);

// ── Chat endpoints ────────────────────────────────────────────
export const sendChatMessage     = (userId, content, plantType) =>
    api.post('/chat', { userId, content, plantType });

export const getChatHistory      = (userId) =>
    api.get('/chat/history', { params: { userId } });

// ── Health check ──────────────────────────────────────────────
export const checkHealth         = () => api.get('/health');

export const clearChatHistory = (userId) =>
    api.delete('/chat/history', { params: { userId } });

export default api;