import { useState, useEffect, useCallback } from 'react';
import { getLatestReading, getMoistureHistory, getChatHistory } from '../api/plantApi';
import { dark } from '../components/Sidebar';

// ── Hardcoded emergency contacts ───────────────────────────────
const EMERGENCY_CONTACTS = [
    { name: 'Dr. Sarah Mitchell',  role: 'Primary Physician',   phone: '+1 (555) 012-3456', avatar: 'SM' },
    { name: 'James Okafor',        role: 'Family Contact',      phone: '+1 (555) 987-6543', avatar: 'JO' },
    { name: 'Linda Okafor',        role: 'Family Contact',      phone: '+1 (555) 876-5432', avatar: 'LO' },
    { name: 'City Emergency Svcs', role: 'Emergency Services',  phone: '911',               avatar: '🚨' },
];

const MONITORED_USER_ID = 'user_3CoRTMv2LpqYBdO8Osrl9V6wj8J';

const card = {
    background:   dark.surface,
    border:       `1px solid ${dark.border}`,
    borderRadius: 12,
    padding:      '1rem 1.25rem',
};

const sectionLabel = {
    fontSize: 11, fontWeight: 500, color: dark.textMuted,
    textTransform: 'uppercase', letterSpacing: '0.07em',
    marginBottom: 12, display: 'block',
};

function timeAgo(dateStr) {
    if (!dateStr) return 'Never';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins  = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days  = Math.floor(diff / 86400000);
    if (mins  < 1)   return 'Just now';
    if (mins  < 60)  return `${mins}m ago`;
    if (hours < 24)  return `${hours}h ago`;
    return `${days}d ago`;
}

function StatusDot({ active }) {
    return (
        <span style={{
            width: 8, height: 8, borderRadius: '50%', display: 'inline-block',
            background: active ? dark.greenText : dark.textDim,
            marginRight: 6,
            ...(active ? { animation: 'pulse 1.5s infinite' } : {}),
        }} />
    );
}

function WellnessBadge({ status }) {
    const map = {
        good:     { label: 'Active & Well',     bg: dark.greenDim,  color: dark.greenText, border: '#2a4a1a' },
        warning:  { label: 'Check In Needed',   bg: '#2d2210',      color: '#e67e22',      border: '#5a3a10' },
        critical: { label: 'Needs Attention',   bg: '#2d1a1a',      color: '#e74c3c',      border: '#5a2020' },
        unknown:  { label: 'No Data Yet',       bg: dark.surfaceHi, color: dark.textMuted, border: dark.border },
    };
    const s = map[status] || map.unknown;
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 12, fontWeight: 500, padding: '5px 12px',
            borderRadius: 20, background: s.bg, color: s.color,
            border: `1px solid ${s.border}`,
        }}>
      <StatusDot active={status === 'good'} />
            {s.label}
    </span>
    );
}

export default function FamilyDashboard() {
    const [latestReading, setLatestReading] = useState(null);
    const [history, setHistory]             = useState([]);
    const [lastChat, setLastChat]           = useState(null);
    const [loading, setLoading]             = useState(true);
    const [lastUpdated, setLastUpdated]     = useState(null);

    const fetchData = useCallback(async () => {
        try {
            const [latestRes, historyRes, chatRes] = await Promise.allSettled([
                getLatestReading(MONITORED_USER_ID),
                getMoistureHistory(MONITORED_USER_ID, 10),
                getChatHistory(MONITORED_USER_ID),
            ]);

            if (latestRes.status === 'fulfilled') setLatestReading(latestRes.value.data);
            if (historyRes.status === 'fulfilled') setHistory(historyRes.value.data);
            if (chatRes.status  === 'fulfilled' && chatRes.value.data.length > 0) {
                setLastChat(chatRes.value.data[chatRes.value.data.length - 1]);
            }
            setLastUpdated(new Date());
        } catch {
            // non-fatal
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, [fetchData]);

    // Derive wellness status from latest reading + activity time
    function getWellnessStatus() {
        if (!latestReading) return 'unknown';
        const hoursSince = (Date.now() - new Date(latestReading.createdAt)) / 3600000;
        if (hoursSince > 48) return 'critical';
        if (hoursSince > 24) return 'warning';
        return 'good';
    }

    const wellnessStatus = getWellnessStatus();

    // Moisture trend — is it going up (being watered) or down (neglected)?
    function getMoistureTrend() {
        if (history.length < 2) return null;
        const recent = history.slice(-3).map(r => r.moisture);
        const avg    = recent.reduce((a, b) => a + b, 0) / recent.length;
        const first  = history[0].moisture;
        if (avg > first + 5)  return { label: 'Being tended',    color: dark.greenText, arrow: '↑' };
        if (avg < first - 5)  return { label: 'Drying out',      color: '#e67e22',      arrow: '↓' };
        return                       { label: 'Stable',           color: dark.textMuted, arrow: '→' };
    }

    const trend = getMoistureTrend();

    return (
        <div style={{ maxWidth: 860, margin: '0 auto', padding: '1.5rem',
            color: dark.text }}>

            {/* ── Header ─────────────────────────────────────────── */}
            <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                        <h1 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 4px',
                            color: dark.text }}>
                            Family Dashboard
                        </h1>
                        <p style={{ fontSize: 13, color: dark.textMuted, margin: 0 }}>
                            Read-only · auto-refreshes every 30s
                            {lastUpdated && ` · last at ${lastUpdated.toLocaleTimeString()}`}
                        </p>
                    </div>
                    <WellnessBadge status={wellnessStatus} />
                </div>
            </div>

            {/* ── Disaster alert banner (shell) ──────────────────── */}
            <div style={{
                ...card,
                marginBottom: 12,
                background: '#2d2210',
                border: `1px solid #5a3a10`,
                display: 'flex', alignItems: 'center', gap: 12,
            }}>
                <span style={{ fontSize: 20 }}>⚠️</span>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#e67e22',
                        marginBottom: 2 }}>
                        Disaster Alert System
                    </div>
                    <div style={{ fontSize: 12, color: dark.textMuted }}>
                        No active alerts in monitored area · System monitoring National Weather Service
                    </div>
                </div>
                <span style={{ fontSize: 11, color: dark.textDim,
                    background: dark.surfaceHi, padding: '3px 10px',
                    borderRadius: 20, border: `1px solid ${dark.border}`,
                    whiteSpace: 'nowrap' }}>
          All Clear
        </span>
            </div>

            {/* ── Row 1: stat cards ──────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
                gap: 10, marginBottom: 12 }}>

                {/* Last plant activity */}
                <div style={{ background: dark.surfaceHi, border: `1px solid ${dark.border}`,
                    borderRadius: 10, padding: '1rem', textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: dark.textMuted, marginBottom: 6 }}>
                        Last Plant Activity
                    </div>
                    {loading
                        ? <div style={{ height: 24, background: dark.border, borderRadius: 4,
                            margin: '0 auto', width: 80 }} />
                        : <div style={{ fontSize: 20, fontWeight: 600,
                            color: latestReading ? dark.greenText : dark.textDim }}>
                            {timeAgo(latestReading?.createdAt)}
                        </div>
                    }
                </div>

                {/* Current moisture */}
                <div style={{ background: dark.surfaceHi, border: `1px solid ${dark.border}`,
                    borderRadius: 10, padding: '1rem', textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: dark.textMuted, marginBottom: 6 }}>
                        Soil Moisture
                    </div>
                    {loading
                        ? <div style={{ height: 24, background: dark.border, borderRadius: 4,
                            margin: '0 auto', width: 60 }} />
                        : <div style={{ fontSize: 20, fontWeight: 600,
                            color: dark.greenText }}>
                            {latestReading ? `${latestReading.moisture}%` : '--'}
                        </div>
                    }
                </div>

                {/* Last chat */}
                <div style={{ background: dark.surfaceHi, border: `1px solid ${dark.border}`,
                    borderRadius: 10, padding: '1rem', textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: dark.textMuted, marginBottom: 6 }}>
                        Last Sprout Chat
                    </div>
                    {loading
                        ? <div style={{ height: 24, background: dark.border, borderRadius: 4,
                            margin: '0 auto', width: 80 }} />
                        : <div style={{ fontSize: 20, fontWeight: 600,
                            color: lastChat ? dark.text : dark.textDim }}>
                            {timeAgo(lastChat?.createdAt)}
                        </div>
                    }
                </div>
            </div>

            {/* ── Row 2: moisture trend + activity ───────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr',
                gap: 12, marginBottom: 12 }}>

                {/* Moisture trend */}
                <div style={card}>
                    <span style={sectionLabel}>Moisture trend</span>
                    {loading ? (
                        <div style={{ height: 80, background: dark.surfaceHi,
                            borderRadius: 8 }} />
                    ) : history.length === 0 ? (
                        <div style={{ textAlign: 'center', color: dark.textMuted,
                            fontSize: 13, padding: '1.5rem 0' }}>
                            No readings yet
                        </div>
                    ) : (
                        <>
                            {trend && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8,
                                    marginBottom: 14 }}>
                  <span style={{ fontSize: 24, fontWeight: 700,
                      color: trend.color }}>
                    {trend.arrow}
                  </span>
                                    <span style={{ fontSize: 14, fontWeight: 500,
                                        color: trend.color }}>
                    {trend.label}
                  </span>
                                </div>
                            )}
                            {/* Mini bar chart */}
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3,
                                height: 60 }}>
                                {history.slice(-10).map((r, i) => (
                                    <div key={i} style={{ flex: 1, display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center', gap: 3 }}>
                                        <div style={{
                                            width: '100%',
                                            height: `${r.moisture * 0.55}px`,
                                            background: r.moisture > 60
                                                ? dark.greenText
                                                : r.moisture > 30 ? '#e67e22' : '#e74c3c',
                                            borderRadius: '3px 3px 0 0',
                                            minHeight: 4,
                                            transition: 'height 0.3s ease',
                                        }} />
                                    </div>
                                ))}
                            </div>
                            <div style={{ fontSize: 11, color: dark.textDim, marginTop: 6 }}>
                                Last {history.slice(-10).length} readings
                            </div>
                        </>
                    )}
                </div>

                {/* Plant status */}
                <div style={card}>
                    <span style={sectionLabel}>Plant status</span>
                    {loading ? (
                        <div style={{ height: 80, background: dark.surfaceHi,
                            borderRadius: 8 }} />
                    ) : !latestReading ? (
                        <div style={{ textAlign: 'center', color: dark.textMuted,
                            fontSize: 13, padding: '1.5rem 0' }}>
                            No data available
                        </div>
                    ) : (
                        <>
                            <div style={{ display: 'flex', alignItems: 'flex-end',
                                gap: 4, marginBottom: 10 }}>
                <span style={{ fontSize: 42, fontWeight: 600,
                    color: dark.greenText, lineHeight: 1 }}>
                  {latestReading.moisture}
                </span>
                                <span style={{ fontSize: 18, color: dark.textMuted,
                                    marginBottom: 4 }}>%</span>
                            </div>
                            <div style={{ fontSize: 12, color: dark.textMuted,
                                marginBottom: 10 }}>
                                {latestReading.status}
                            </div>
                            {/* Moisture bar */}
                            <div style={{ height: 6, borderRadius: 3,
                                background: dark.surfaceHi, overflow: 'hidden' }}>
                                <div style={{
                                    width: `${latestReading.moisture}%`, height: '100%',
                                    background: dark.greenText, borderRadius: 3,
                                    transition: 'width 0.6s ease',
                                }} />
                            </div>
                            <div style={{ fontSize: 11, color: dark.textDim, marginTop: 8 }}>
                                Updated {timeAgo(latestReading.createdAt)}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* ── Emergency contacts ─────────────────────────────── */}
            <div style={card}>
                <div style={{ display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between', marginBottom: 14 }}>
                    <span style={sectionLabel}>Emergency contacts</span>
                    <span style={{ fontSize: 11, color: dark.textDim,
                        background: dark.surfaceHi, padding: '3px 10px',
                        borderRadius: 20, border: `1px solid ${dark.border}` }}>
            Read only
          </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {EMERGENCY_CONTACTS.map((contact, i) => (
                        <div key={i} style={{
                            display: 'flex', alignItems: 'center', gap: 12,
                            padding: '10px 12px', borderRadius: 8,
                            background: dark.surfaceHi,
                            border: `1px solid ${dark.border}`,
                        }}>
                            {/* Avatar */}
                            <div style={{
                                width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                                background: contact.role === 'Emergency Services'
                                    ? '#2d1a1a' : dark.greenDim,
                                display: 'flex', alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: contact.avatar.length > 2 ? 16 : 12,
                                fontWeight: 600,
                                color: contact.role === 'Emergency Services'
                                    ? '#e74c3c' : dark.greenText,
                                border: `1px solid ${contact.role === 'Emergency Services'
                                    ? '#5a2020' : '#2a4a1a'}`,
                            }}>
                                {contact.avatar}
                            </div>

                            {/* Info */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: 13, fontWeight: 500,
                                    color: dark.text, marginBottom: 2 }}>
                                    {contact.name}
                                </div>
                                <div style={{ fontSize: 11, color: dark.textMuted }}>
                                    {contact.role}
                                </div>
                            </div>

                            {/* Phone */}
                            <div style={{ fontSize: 13, color: dark.textMuted,
                                fontFamily: 'monospace', flexShrink: 0 }}>
                                {contact.phone}
                            </div>

                            {/* Call badge for emergency */}
                            {contact.role === 'Emergency Services' && (
                                <span style={{
                                    fontSize: 11, fontWeight: 600,
                                    background: '#2d1a1a', color: '#e74c3c',
                                    padding: '3px 8px', borderRadius: 6,
                                    border: '1px solid #5a2020', flexShrink: 0,
                                }}>
                  EMERGENCY
                </span>
                            )}
                        </div>
                    ))}
                </div>

                <p style={{ fontSize: 11, color: dark.textDim, marginTop: 12,
                    textAlign: 'center' }}>
                    Contact list managed by system administrator
                </p>
            </div>

            <style>{`
        @keyframes pulse {
          0%,100% { opacity:1; }
          50%      { opacity:0.4; }
        }
      `}</style>
        </div>
    );
}
