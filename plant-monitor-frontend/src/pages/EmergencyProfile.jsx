import { useState, useEffect } from 'react';
import { dark } from '../components/Sidebar';

const STORAGE_KEY = 'sprout_emergency_profile';

// ── Static options ─────────────────────────────────────────────
const MEDICAL_DEVICES = [
    { id: 'ventilator',   label: 'Ventilator',           icon: '🫁' },
    { id: 'oxygen',       label: 'Oxygen Supply',         icon: '💨' },
    { id: 'insulin',      label: 'Insulin Refrigeration', icon: '💉' },
    { id: 'wheelchair',   label: 'Power Wheelchair',      icon: '♿' },
    { id: 'hearing',      label: 'Hearing Aid',           icon: '👂' },
    { id: 'cpap',         label: 'CPAP Machine',          icon: '😴' },
    { id: 'dialysis',     label: 'Dialysis',              icon: '🩺' },
    { id: 'other',        label: 'Other',                 icon: '➕' },
];

const MOBILITY_LEVELS = [
    { id: 'independent',  label: 'Fully Independent',   desc: 'Can evacuate without assistance' },
    { id: 'assisted',     label: 'Needs Assistance',    desc: 'Requires help from another person' },
    { id: 'wheelchair',   label: 'Wheelchair User',     desc: 'Requires accessible evacuation route' },
    { id: 'bedridden',    label: 'Bedridden',           desc: 'Cannot self-evacuate' },
];

// ── Shared styles ──────────────────────────────────────────────
const card = {
    background:   dark.surface,
    border:       `1px solid ${dark.border}`,
    borderRadius: 12,
    padding:      '1rem 1.25rem',
    marginBottom: 12,
};

const sectionLabel = {
    fontSize: 11, fontWeight: 500, color: dark.textMuted,
    textTransform: 'uppercase', letterSpacing: '0.07em',
    marginBottom: 12, display: 'block',
};

const inputStyle = {
    width: '100%', padding: '9px 13px',
    borderRadius: 8, border: `1px solid ${dark.borderHi}`,
    background: dark.surfaceHi, fontSize: 13,
    color: dark.text, fontFamily: 'inherit',
    outline: 'none', boxSizing: 'border-box',
};

export default function EmergencyProfile() {
    const [devices, setDevices]       = useState([]);
    const [mobility, setMobility]     = useState('');
    const [facility, setFacility]     = useState('');
    const [notes, setNotes]           = useState('');
    const [saved, setSaved]           = useState(false);

    // Load saved profile
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const p = JSON.parse(stored);
            setDevices(p.devices   || []);
            setMobility(p.mobility || '');
            setFacility(p.facility || '');
            setNotes(p.notes       || '');
        }
    }, []);

    const toggleDevice = (id) => {
        setDevices(prev =>
            prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
        );
    };

    const handleSave = () => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            devices, mobility, facility, notes,
            savedAt: new Date().toISOString(),
        }));
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    const isComplete = mobility !== '' && facility.trim() !== '';

    return (
        <div style={{ maxWidth: 620, margin: '0 auto', padding: '1.5rem',
            color: dark.text }}>

            {/* Header */}
            <div style={{ marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 4px',
                    color: dark.text }}>
                    Emergency Profile
                </h1>
                <p style={{ fontSize: 13, color: dark.textMuted, margin: 0 }}>
                    Used by Sprout and emergency responders to prioritise your care
                </p>
            </div>

            {/* Info banner */}
            <div style={{
                ...card,
                background: '#0f1e2d',
                border: `1px solid #1a3a5c`,
                display: 'flex', alignItems: 'flex-start', gap: 10,
            }}>
                <span style={{ fontSize: 16, marginTop: 1 }}>ℹ️</span>
                <p style={{ fontSize: 12, color: '#7fb3d3', margin: 0, lineHeight: 1.6 }}>
                    This information is stored locally on your device and shared with
                    Sprout's AI to give you personalised emergency guidance. In a future
                    update it will be visible to authorised responders.
                </p>
            </div>

            {/* Medical devices */}
            <div style={card}>
                <span style={sectionLabel}>Medical devices & dependencies</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)',
                    gap: 8 }}>
                    {MEDICAL_DEVICES.map(d => {
                        const selected = devices.includes(d.id);
                        return (
                            <button key={d.id} onClick={() => toggleDevice(d.id)} style={{
                                display: 'flex', flexDirection: 'column',
                                alignItems: 'center', padding: '12px 8px',
                                borderRadius: 8, fontFamily: 'inherit',
                                border: selected
                                    ? `1.5px solid #e67e22`
                                    : `1px solid ${dark.border}`,
                                background: selected ? '#2d2210' : dark.surfaceHi,
                                color:      selected ? '#e67e22' : dark.textMuted,
                                fontSize: 12, fontWeight: selected ? 500 : 400,
                                cursor: 'pointer', transition: 'all 0.15s',
                            }}>
                                <span style={{ fontSize: 22, marginBottom: 5 }}>{d.icon}</span>
                                {d.label}
                            </button>
                        );
                    })}
                </div>
                {devices.length === 0 && (
                    <p style={{ fontSize: 12, color: dark.textDim,
                        marginTop: 10, textAlign: 'center' }}>
                        Select all that apply — or none if not applicable
                    </p>
                )}
            </div>

            {/* Mobility level */}
            <div style={card}>
                <span style={sectionLabel}>Mobility level</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {MOBILITY_LEVELS.map(m => {
                        const selected = mobility === m.id;
                        return (
                            <button key={m.id} onClick={() => setMobility(m.id)} style={{
                                display: 'flex', alignItems: 'center', gap: 12,
                                padding: '12px 14px', borderRadius: 8,
                                fontFamily: 'inherit', textAlign: 'left',
                                border: selected
                                    ? `1.5px solid ${dark.greenText}`
                                    : `1px solid ${dark.border}`,
                                background: selected ? dark.greenDim : dark.surfaceHi,
                                cursor: 'pointer', transition: 'all 0.15s',
                                width: '100%',
                            }}>
                                {/* Radio dot */}
                                <div style={{
                                    width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
                                    border: selected
                                        ? `2px solid ${dark.greenText}`
                                        : `2px solid ${dark.borderHi}`,
                                    display: 'flex', alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    {selected && (
                                        <div style={{ width: 7, height: 7, borderRadius: '50%',
                                            background: dark.greenText }} />
                                    )}
                                </div>
                                <div>
                                    <div style={{ fontSize: 13, fontWeight: 500,
                                        color: selected ? dark.greenText : dark.text }}>
                                        {m.label}
                                    </div>
                                    <div style={{ fontSize: 11, color: dark.textMuted,
                                        marginTop: 2 }}>
                                        {m.desc}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Nearest medical facility */}
            <div style={card}>
                <span style={sectionLabel}>Nearest medical facility</span>
                <input
                    type="text"
                    placeholder="e.g. St. Mary's Hospital, 123 Main St"
                    value={facility}
                    onChange={e => setFacility(e.target.value)}
                    style={inputStyle}
                />
                <p style={{ fontSize: 11, color: dark.textDim,
                    marginTop: 8, marginBottom: 0 }}>
                    Sprout will reference this location during emergency guidance
                </p>
            </div>

            {/* Additional notes */}
            <div style={card}>
                <span style={sectionLabel}>Additional medical notes</span>
                <textarea
                    rows={3}
                    placeholder="e.g. severe nut allergy, blood type O+, requires refrigerated medication..."
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
                />
            </div>

            {/* Save button */}
            <button
                onClick={handleSave}
                disabled={!isComplete}
                style={{
                    width: '100%', padding: '11px', borderRadius: 10,
                    border: 'none', fontFamily: 'inherit',
                    background: !isComplete
                        ? dark.greenDim
                        : saved ? '#27500A' : dark.green,
                    color: !isComplete ? dark.textDim : '#fff',
                    fontSize: 14, fontWeight: 600,
                    cursor: !isComplete ? 'not-allowed' : 'pointer',
                    transition: 'background 0.2s',
                }}
            >
                {saved ? '✓ Profile saved!' : 'Save emergency profile'}
            </button>

            {!isComplete && (
                <p style={{ textAlign: 'center', fontSize: 12,
                    color: dark.textDim, marginTop: 8 }}>
                    Select a mobility level and enter a medical facility to save
                </p>
            )}
        </div>
    );
}
