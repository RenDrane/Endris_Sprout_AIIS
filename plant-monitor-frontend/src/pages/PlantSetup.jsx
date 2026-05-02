import { useState, useEffect } from 'react';
import { dark }               from '../components/Sidebar';

const PLANT_OPTIONS = [
    { id:'cactus',    label:'Cactus',    icon:'🌵',
        waterFreq:'Every 2–3 weeks',  light:'Bright direct',
        tip:'Let soil dry completely between waterings.' },
    { id:'tomato',    label:'Tomato',    icon:'🍅',
        waterFreq:'Every 2–3 days',   light:'Full sun 6–8h',
        tip:'Keep soil consistently moist, never soggy.' },
    { id:'fern',      label:'Fern',      icon:'🌿',
        waterFreq:'Every 1–2 days',   light:'Indirect light',
        tip:'Mist leaves regularly — loves humidity.' },
    { id:'succulent', label:'Succulent', icon:'🪴',
        waterFreq:'Every 1–2 weeks',  light:'Bright indirect',
        tip:'Water deeply but infrequently.' },
    { id:'basil',     label:'Basil',     icon:'🌱',
        waterFreq:'Every 1–2 days',   light:'Full sun 6h+',
        tip:'Pinch flowers to keep leaves growing.' },
    { id:'orchid',    label:'Orchid',    icon:'🌸',
        waterFreq:'Every 5–7 days',   light:'Indirect light',
        tip:'Water roots only — never the crown.' },
    { id:'pothos',    label:'Pothos',    icon:'🍃',
        waterFreq:'Every 1–2 weeks',  light:'Low to bright',
        tip:'Tolerates neglect — ideal for beginners.' },
    { id:'custom',    label:'Custom',    icon:'✏️',
        waterFreq:'As configured',    light:'Varies',
        tip:'Describe your plant to the AI for tailored advice.' },
];

const STORAGE_KEY = 'sprout_plant_config';

const card = {
    background:   dark.surface,
    border:       `1px solid ${dark.border}`,
    borderRadius: 12,
    padding:      '1rem 1.25rem',
    marginBottom: 12,
};

const sectionLabel = {
    fontSize:11, fontWeight:500, color:dark.textMuted,
    textTransform:'uppercase', letterSpacing:'0.07em',
    marginBottom:10, display:'block',
};

const inputStyle = {
    width:'100%', padding:'9px 13px',
    borderRadius:8, border:`1px solid ${dark.borderHi}`,
    background:dark.surfaceHi, fontSize:13, color:dark.text,
    fontFamily:'inherit', outline:'none', boxSizing:'border-box',
};

export default function PlantSetup() {
    const [selectedPlant, setSelectedPlant] = useState('');
    const [plantName, setPlantName]         = useState('');
    const [customType, setCustomType]       = useState('');
    const [saved, setSaved]                 = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const c = JSON.parse(stored);
            setSelectedPlant(c.plantType  || '');
            setPlantName(c.plantName      || '');
            setCustomType(c.customType    || '');
        }
    }, []);

    const handleSave = () => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            plantType:  selectedPlant,
            plantName:  plantName.trim() || 'My Plant',
            customType: customType.trim(),
            savedAt:    new Date().toISOString(),
        }));
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    const sel = PLANT_OPTIONS.find(p => p.id === selectedPlant);

    return (
        <div style={{ maxWidth:600, margin:'0 auto', padding:'1.5rem',
            color: dark.text }}>

            {/* Header */}
            <div style={{ marginBottom:'1.5rem' }}>
                <h1 style={{ fontSize:22, fontWeight:600, margin:'0 0 4px',
                    color:dark.text }}>
                    My Plant
                </h1>
                <p style={{ fontSize:13, color:dark.textMuted, margin:0 }}>
                    Configure your plant for personalised AI advice
                </p>
            </div>

            {/* Plant nickname */}
            <div style={card}>
                <span style={sectionLabel}>Plant nickname</span>
                <input
                    type="text"
                    placeholder="e.g. Fred the Cactus"
                    value={plantName}
                    onChange={e => setPlantName(e.target.value)}
                    maxLength={40}
                    style={inputStyle}
                />
            </div>

            {/* Plant type grid */}
            <div style={card}>
                <span style={sectionLabel}>Plant type</span>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)',
                    gap:8, marginBottom: selectedPlant === 'custom' ? 10 : 0 }}>
                    {PLANT_OPTIONS.map(plant => {
                        const isSelected = selectedPlant === plant.id;
                        return (
                            <button key={plant.id} onClick={() => setSelectedPlant(plant.id)}
                                    style={{
                                        display:'flex', flexDirection:'column',
                                        alignItems:'center', padding:'12px 8px',
                                        borderRadius:8, fontFamily:'inherit',
                                        border: isSelected
                                            ? `1.5px solid ${dark.greenText}`
                                            : `1px solid ${dark.border}`,
                                        background: isSelected ? dark.greenDim : dark.surfaceHi,
                                        color:      isSelected ? dark.greenText : dark.textMuted,
                                        fontSize:12, fontWeight: isSelected ? 500 : 400,
                                        cursor:'pointer', transition:'all 0.15s',
                                    }}>
                <span style={{ fontSize:22, marginBottom:5 }}>
                  {plant.icon}
                </span>
                                {plant.label}
                            </button>
                        );
                    })}
                </div>
                {selectedPlant === 'custom' && (
                    <input
                        type="text"
                        placeholder="Enter your plant type (e.g. Spider Plant)"
                        value={customType}
                        onChange={e => setCustomType(e.target.value)}
                        style={inputStyle}
                    />
                )}
            </div>

            {/* Care info preview */}
            {sel && selectedPlant !== 'custom' && (
                <div style={{
                    ...card,
                    background: dark.greenDim,
                    border: `1px solid #2a4a1a`,
                }}>
                    <div style={{ display:'flex', alignItems:'center',
                        gap:12, marginBottom:14 }}>
                        <span style={{ fontSize:34 }}>{sel.icon}</span>
                        <div>
                            <div style={{ fontSize:15, fontWeight:600,
                                color:dark.greenText }}>
                                {sel.label}
                            </div>
                            <div style={{ fontSize:12, color:dark.textMuted,
                                marginTop:2 }}>
                                {sel.tip}
                            </div>
                        </div>
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr',
                        gap:8 }}>
                        {[
                            { icon:'💧', label:'Watering', val: sel.waterFreq },
                            { icon:'☀️', label:'Sunlight', val: sel.light     },
                        ].map(({ icon, label, val }) => (
                            <div key={label} style={{
                                background:'rgba(0,0,0,0.2)',
                                borderRadius:8, padding:'10px 12px',
                                border:`1px solid #2a4a1a`,
                            }}>
                                <div style={{ fontSize:11, color:dark.textMuted,
                                    marginBottom:3 }}>
                                    {icon} {label}
                                </div>
                                <div style={{ fontSize:13, fontWeight:500,
                                    color:dark.greenText }}>
                                    {val}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Save button */}
            <button
                onClick={handleSave}
                disabled={!selectedPlant}
                style={{
                    width:'100%', padding:'11px',
                    borderRadius:10, border:'none', fontFamily:'inherit',
                    background: !selectedPlant
                        ? dark.greenDim
                        : saved ? '#27500A' : dark.green,
                    color: !selectedPlant ? dark.greenText : '#fff',
                    fontSize:14, fontWeight:600,
                    cursor: !selectedPlant ? 'not-allowed' : 'pointer',
                    transition:'background 0.2s',
                }}
            >
                {saved ? '✓ Saved!' : 'Save configuration'}
            </button>

            {!selectedPlant && (
                <p style={{ textAlign:'center', fontSize:12,
                    color:dark.textMuted, marginTop:8 }}>
                    Select a plant type to continue
                </p>
            )}
        </div>
    );
}
