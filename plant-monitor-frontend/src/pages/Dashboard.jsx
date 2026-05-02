import { useState, useEffect, useCallback } from 'react';
import StatusCard         from '../components/StatusCard';
import MoistureLineChart  from '../components/MoistureLineChart';
import WateringDonutChart from '../components/WateringDonutChart';
import LoadingSpinner     from '../components/LoadingSpinner';
import { getLatestReading, getMoistureHistory } from '../api/plantApi';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { dark }           from '../components/Sidebar';

const POLL_INTERVAL = 5000;
const HISTORY_LIMIT = 30;

// ── Shared dark card style ─────────────────────────────────────
export const card = {
    background:   dark.surface,
    border:       `1px solid ${dark.border}`,
    borderRadius: 12,
    padding:      '1rem 1.25rem',
};

const metricCard = {
    background:   dark.surfaceHi,
    border:       `1px solid ${dark.border}`,
    borderRadius: 10,
    padding:      '1rem',
    textAlign:    'center',
};

const sectionLabel = {
    fontSize:      11,
    fontWeight:    500,
    color:         dark.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom:  12,
    display:       'block',
};

function StatusPill({ status }) {
    const map = {
        'Critical - Water Now':  { bg:'#2d1a1a', color:'#e74c3c', dot:'#e74c3c' },
        'Low - Water Soon':      { bg:'#2d2210', color:'#e67e22', dot:'#e67e22' },
        'Good':                  { bg: dark.greenDim, color: dark.greenText, dot: dark.greenText },
        'Wet - No Water Needed': { bg:'#0f1e2d', color:'#3498db', dot:'#3498db' },
    };
    const s = map[status] ?? { bg:dark.surfaceHi, color:dark.textMuted, dot:dark.textMuted };
    return (
        <span style={{
            display:'inline-flex', alignItems:'center', gap:6,
            fontSize:12, fontWeight:500,
            padding:'5px 12px', borderRadius:20,
            background: s.bg, color: s.color,
        }}>
      <span style={{ width:6, height:6, borderRadius:'50%',
          background:s.dot, display:'inline-block' }} />
            {status}
    </span>
    );
}

export default function Dashboard() {
    const { userId, firstName }             = useCurrentUser();
    const [latestReading, setLatestReading] = useState(null);
    const [history, setHistory]             = useState([]);
    const [loading, setLoading]             = useState(true);
    const [error, setError]                 = useState(null);
    const [lastUpdated, setLastUpdated]     = useState(null);
    const [readingCount, setReadingCount]   = useState(0);

    const fetchData = useCallback(async () => {
        try {
            const [latestRes, historyRes] = await Promise.all([
                getLatestReading(userId),
                getMoistureHistory(userId, HISTORY_LIMIT),
            ]);
            setLatestReading(latestRes.data);
            setHistory(historyRes.data);
            setReadingCount(historyRes.data.length);
            setLastUpdated(new Date());
            setError(null);
        } catch (err) {
            if (err.response?.status !== 404) {
                setError('Cannot reach backend. Is the server running?');
            }
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, POLL_INTERVAL);
        return () => clearInterval(interval);
    }, [fetchData]);

    const avgMoisture = history.length
        ? Math.round(history.reduce((s, r) => s + r.moisture, 0) / history.length)
        : null;
    const minMoisture = history.length ? Math.min(...history.map(r => r.moisture)) : null;
    const maxMoisture = history.length ? Math.max(...history.map(r => r.moisture)) : null;

    return (
        <div style={{ maxWidth:900, margin:'0 auto', padding:'1.5rem',
            color: dark.text }}>

            {/* Header */}
            <div style={{ marginBottom:'1.5rem' }}>
                <div style={{ display:'flex', alignItems:'center',
                    gap:10, marginBottom:4 }}>
                    <h1 style={{ fontSize:22, fontWeight:600, margin:0,
                        color: dark.text }}>
                        Dashboard
                    </h1>
                    {/* Live pill */}
                    <span style={{
                        display:'inline-flex', alignItems:'center', gap:6,
                        fontSize:12, fontWeight:500,
                        color: dark.greenText,
                        background: dark.greenDim,
                        padding:'4px 12px', borderRadius:20,
                        border:`1px solid #2a4a1a`,
                    }}>
            <span style={{
                width:8, height:8, borderRadius:'50%',
                background: dark.greenText,
                display:'inline-block',
                animation:'pulse 1.5s infinite',
            }} />
            Live
          </span>
                </div>
                <p style={{ fontSize:13, color:dark.textMuted, margin:0 }}>
                    Soil moisture · updates every 5s
                    {lastUpdated && ` · last at ${lastUpdated.toLocaleTimeString()}`}
                </p>
            </div>

            {/* Error */}
            {error && (
                <div style={{
                    marginBottom:'1rem', padding:'10px 14px',
                    background:'#2d1a1a', border:`1px solid #5a2020`,
                    borderRadius:8, fontSize:13, color:'#e74c3c',
                }}>
                    ⚠️ {error}
                </div>
            )}

            {/* Metric strip */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)',
                gap:10, marginBottom:12 }}>
                {[
                    { label:'Current',   value: latestReading?.moisture, color: dark.greenText },
                    { label:'Average',   value: avgMoisture,              color: dark.text      },
                    { label:'Min today', value: minMoisture,              color: dark.amber     },
                    { label:'Max today', value: maxMoisture,              color: dark.text      },
                ].map(({ label: l, value, color }) => (
                    <div key={l} style={metricCard}>
                        <div style={{ fontSize:12, color:dark.textMuted,
                            marginBottom:6 }}>{l}</div>
                        {loading
                            ? <div style={{ height:28, background:dark.border,
                                borderRadius:4, margin:'0 auto', width:48 }} />
                            : <div style={{ fontSize:24, fontWeight:600, color }}>
                                {value != null ? `${value}%` : '--'}
                            </div>
                        }
                    </div>
                ))}
            </div>

            {/* Status + Donut */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr',
                gap:12, marginBottom:12 }}>

                {/* Current reading card */}
                <div style={card}>
                    <span style={sectionLabel}>Current reading</span>
                    {loading ? (
                        <div style={{ padding:'2rem 0', display:'flex',
                            justifyContent:'center' }}>
                            <LoadingSpinner size="lg" />
                        </div>
                    ) : !latestReading ? (
                        <div style={{ textAlign:'center', color:dark.textMuted,
                            padding:'2rem 0', fontSize:13 }}>
                            <div style={{ fontSize:32, marginBottom:8 }}>🌱</div>
                            No readings yet
                        </div>
                    ) : (
                        <>
                            <div style={{ display:'flex', alignItems:'flex-end',
                                gap:4, marginBottom:12 }}>
                <span style={{ fontSize:56, fontWeight:600,
                    color:dark.greenText, lineHeight:1 }}>
                  {latestReading.moisture}
                </span>
                                <span style={{ fontSize:22, color:dark.textMuted,
                                    marginBottom:8 }}>%</span>
                            </div>
                            <StatusPill status={latestReading.status} />
                            <div style={{ marginTop:16, display:'flex',
                                flexDirection:'column', gap:8 }}>
                                {[
                                    { label:'Moisture',  val: latestReading.moisture,
                                        pct: latestReading.moisture },
                                    { label:'Raw value',
                                        val: latestReading.raw,
                                        pct: Math.round((latestReading.raw / 1023) * 100) },
                                ].map(({ label: l, val, pct }) => (
                                    <div key={l} style={{ display:'flex', alignItems:'center',
                                        gap:10, fontSize:13 }}>
                    <span style={{ width:68, color:dark.textMuted,
                        flexShrink:0 }}>{l}</span>
                                        <div style={{ flex:1, height:5, borderRadius:3,
                                            background:dark.surfaceHi,
                                            overflow:'hidden' }}>
                                            <div style={{
                                                width:`${pct}%`, height:'100%',
                                                background: dark.greenText,
                                                borderRadius:3, transition:'width 0.6s ease',
                                            }} />
                                        </div>
                                        <span style={{ width:36, textAlign:'right',
                                            fontWeight:500, color:dark.text,
                                            fontSize:12 }}>{val}</span>
                                    </div>
                                ))}
                            </div>
                            <div style={{ fontSize:11, color:dark.textDim, marginTop:14 }}>
                                Last reading:{' '}
                                {new Date(latestReading.createdAt).toLocaleTimeString()}
                            </div>
                        </>
                    )}
                </div>

                {/* Donut card */}
                <div style={{ ...card, display:'flex', flexDirection:'column' }}>
                    <span style={sectionLabel}>Watering urgency</span>
                    {loading ? (
                        <div style={{ flex:1, display:'flex', alignItems:'center',
                            justifyContent:'center' }}>
                            <LoadingSpinner size="lg" />
                        </div>
                    ) : (
                        <WateringDonutChart moisture={latestReading?.moisture ?? null} />
                    )}
                </div>
            </div>

            {/* Line chart */}
            <div style={{ ...card, marginBottom:12 }}>
                <div style={{ display:'flex', alignItems:'center',
                    justifyContent:'space-between', marginBottom:10 }}>
                    <span style={sectionLabel}>Moisture over time</span>
                    <span style={{ fontSize:11, color:dark.textMuted,
                        background:dark.surfaceHi,
                        padding:'3px 10px', borderRadius:20,
                        border:`1px solid ${dark.border}` }}>
            {readingCount} readings
          </span>
                </div>
                {/* Legend */}
                <div style={{ display:'flex', gap:16, marginBottom:10,
                    flexWrap:'wrap' }}>
                    {[
                        { color:'#e74c3c', label:'Critical ≤30%' },
                        { color:'#e67e22', label:'Low ≤60%'      },
                        { color:dark.greenText, label:'Good ≤80%'},
                        { color:'#3498db', label:'Wet >80%'      },
                    ].map(({ color, label: l }) => (
                        <div key={l} style={{ display:'flex', alignItems:'center',
                            gap:5, fontSize:11, color:dark.textMuted }}>
              <span style={{ width:8, height:8, borderRadius:'50%',
                  background:color, display:'inline-block' }} />
                            {l}
                        </div>
                    ))}
                </div>
                {loading
                    ? <div style={{ padding:'3rem 0', display:'flex',
                        justifyContent:'center' }}>
                        <LoadingSpinner size="lg" />
                    </div>
                    : <MoistureLineChart data={history} dark={dark} />
                }
            </div>

            {/* Recent readings table */}
            {history.length > 0 && (
                <div style={card}>
                    <span style={sectionLabel}>Recent readings</span>
                    <table style={{ width:'100%', fontSize:13,
                        borderCollapse:'collapse' }}>
                        <thead>
                        <tr style={{ borderBottom:`1px solid ${dark.border}` }}>
                            {['Time','Moisture','Status','Raw'].map(h => (
                                <th key={h} style={{
                                    textAlign:'left', paddingBottom:8, paddingRight:12,
                                    fontSize:11, fontWeight:500, color:dark.textMuted,
                                    textTransform:'uppercase', letterSpacing:'0.05em',
                                }}>{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody>
                        {[...history].reverse().slice(0,8).map(r => (
                            <tr key={r._id}
                                style={{ borderBottom:`1px solid ${dark.border}` }}>
                                <td style={{ padding:'9px 12px 9px 0',
                                    color:dark.textMuted }}>
                                    {new Date(r.createdAt).toLocaleTimeString()}
                                </td>
                                <td style={{ padding:'9px 12px 9px 0',
                                    fontWeight:600, color:dark.greenText }}>
                                    {r.moisture}%
                                </td>
                                <td style={{ padding:'9px 12px 9px 0' }}>
                                    <StatusPill status={r.status} />
                                </td>
                                <td style={{ padding:'9px 0', fontSize:11,
                                    color:dark.textDim,
                                    fontFamily:'monospace' }}>
                                    {r.raw}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}

            <style>{`
        @keyframes pulse {
          0%,100% { opacity:1; box-shadow:0 0 0 0 rgba(106,176,76,0.4); }
          50%      { opacity:0.6; box-shadow:0 0 0 4px rgba(106,176,76,0); }
        }
      `}</style>
        </div>
    );
}
