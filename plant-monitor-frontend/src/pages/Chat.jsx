import { useState, useEffect, useRef }    from 'react';
import { sendChatMessage, getChatHistory,
    clearChatHistory }               from '../api/plantApi';
import { useCurrentUser }                 from '../hooks/useCurrentUser';
import LoadingSpinner                     from '../components/LoadingSpinner';
import { dark }                           from '../components/Sidebar';

const STORAGE_KEY = 'sprout_plant_config';

const SUGGESTIONS = [
    'When should I water my plant?',
    'Signs of overwatering?',
    'How much sunlight does it need?',
    'Why are leaves turning yellow?',
    'Give me a weekly care schedule',
];

const card = {
    background:   dark.surface,
    border:       `1px solid ${dark.border}`,
    borderRadius: 12,
    padding:      '1rem 1.25rem',
};

export default function Chat() {
    const { userId }                      = useCurrentUser();
    const [messages, setMessages]         = useState([]);
    const [input, setInput]               = useState('');
    const [loading, setLoading]           = useState(false);
    const [fetching, setFetching]         = useState(true);
    const [plantConfig, setPlantConfig]   = useState(null);
    const [clearing, setClearing]         = useState(false);
    const [moistureCtx, setMoistureCtx]   = useState(null);
    const bottomRef                       = useRef(null);
    const inputRef                        = useRef(null);

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) setPlantConfig(JSON.parse(stored));
    }, []);

    useEffect(() => {
        if (!userId || userId === 'anonymous') return;
        const load = async () => {
            try {
                const res = await getChatHistory(userId);
                setMessages(res.data);
            } catch { /* no history yet */ }
            finally { setFetching(false); }
        };
        load();
    }, [userId]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior:'smooth' });
    }, [messages, loading]);

    const handleSend = async (text) => {
        const trimmed = (text || input).trim();
        if (!trimmed || loading) return;
        const plantType = plantConfig?.customType || plantConfig?.plantType || 'unknown';
        const tempId    = Date.now().toString();

        setMessages(prev => [...prev, {
            _id: tempId, role:'user', content: trimmed,
            createdAt: new Date().toISOString(),
        }]);
        setInput('');
        setLoading(true);
        inputRef.current?.focus();

        try {
            const res = await sendChatMessage(userId, trimmed, plantType);
            setMoistureCtx(res.data.context?.moistureLevel ?? null);
            setMessages(prev => [...prev, {
                _id: tempId + '_ai', role:'assistant',
                content: res.data.reply,
                createdAt: new Date().toISOString(),
            }]);
        } catch {
            setMessages(prev => [...prev, {
                _id: tempId + '_err', role:'assistant',
                content: '⚠️ Could not reach the server.',
                createdAt: new Date().toISOString(),
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = async () => {
        if (!window.confirm('Clear all chat history?')) return;
        setClearing(true);
        try { await clearChatHistory(userId); setMessages([]); }
        catch { alert('Failed to clear history'); }
        finally { setClearing(false); }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault(); handleSend();
        }
    };

    const plantLabel = plantConfig?.plantName
        || plantConfig?.customType
        || plantConfig?.plantType
        || 'your plant';
    const plantType  = plantConfig?.customType
        || plantConfig?.plantType || null;

    return (
        <div style={{
            maxWidth:680, margin:'0 auto', padding:'1.5rem',
            display:'flex', flexDirection:'column',
            height:'calc(100vh - 40px)', color: dark.text,
        }}>

            {/* Header */}
            <div style={{ marginBottom:'1rem' }}>
                <div style={{ display:'flex', alignItems:'center',
                    justifyContent:'space-between' }}>
                    <h1 style={{ fontSize:22, fontWeight:600, margin:0,
                        color: dark.text }}>
                        AI Plant Assistant
                    </h1>
                    {messages.length > 0 && (
                        <button onClick={handleClear} disabled={clearing} style={{
                            fontSize:12, padding:'5px 12px', borderRadius:8,
                            border:`1px solid #5a2020`,
                            background:'#2d1a1a', color:'#e74c3c', cursor:'pointer',
                        }}>
                            {clearing ? '...' : '🗑 Clear'}
                        </button>
                    )}
                </div>
                <div style={{ display:'flex', alignItems:'center',
                    gap:6, marginTop:8, flexWrap:'wrap' }}>
                    {plantType && (
                        <span style={{
                            fontSize:12, background:dark.greenDim,
                            color:dark.greenText, padding:'3px 10px',
                            borderRadius:20, fontWeight:500,
                            border:`1px solid #2a4a1a`,
                        }}>🌿 {plantType}</span>
                    )}
                    {moistureCtx !== null && (
                        <span style={{
                            fontSize:12, background:'#0f1e2d',
                            color:'#3498db', padding:'3px 10px',
                            borderRadius:20, fontWeight:500,
                            border:`1px solid #1a3a5c`,
                        }}>💧 {moistureCtx}% moisture</span>
                    )}
                    {!plantType && (
                        <span style={{ fontSize:12, color:dark.amber }}>
              ⚠️ Set your plant in{' '}
                            <a href="/plant-setup"
                               style={{ color:dark.amber, fontWeight:500 }}>
                Plant Setup
              </a>{' '}
                            for better advice
            </span>
                    )}
                </div>
            </div>

            {/* Thread */}
            <div style={{
                ...card, flex:1, overflowY:'auto', marginBottom:10,
                minHeight:0, display:'flex', flexDirection:'column', gap:14,
            }}>
                {fetching ? (
                    <div style={{ display:'flex', justifyContent:'center',
                        padding:'3rem 0' }}>
                        <LoadingSpinner size="lg" />
                    </div>

                ) : messages.length === 0 ? (
                    <div style={{ display:'flex', flexDirection:'column',
                        alignItems:'center', justifyContent:'center',
                        flex:1, textAlign:'center', padding:'2rem' }}>
                        <div style={{ fontSize:52, marginBottom:14 }}>🌱</div>
                        <div style={{ fontSize:16, fontWeight:600,
                            color:dark.greenText, marginBottom:4 }}>
                            Hi! I'm Sprout.
                        </div>
                        <div style={{ fontSize:13, color:dark.textMuted,
                            marginBottom:24 }}>
                            Ask me anything about{' '}
                            <strong style={{ color:dark.text }}>{plantLabel}</strong>
                        </div>
                        <div style={{ display:'flex', flexWrap:'wrap',
                            gap:6, justifyContent:'center' }}>
                            {SUGGESTIONS.map(s => (
                                <button key={s} onClick={() => handleSend(s)} style={{
                                    fontSize:12, padding:'7px 13px', borderRadius:20,
                                    border:`1px solid ${dark.borderHi}`,
                                    background:dark.surfaceHi, color:dark.greenText,
                                    cursor:'pointer', transition:'all 0.15s',
                                }}>{s}</button>
                            ))}
                        </div>
                    </div>

                ) : (
                    <>
                        {messages.map(msg => (
                            <div key={msg._id} style={{
                                display:'flex', alignItems:'flex-end', gap:8,
                                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                            }}>
                                {/* Avatar */}
                                <div style={{
                                    width:28, height:28, borderRadius:'50%', flexShrink:0,
                                    display:'flex', alignItems:'center',
                                    justifyContent:'center',
                                    fontSize:11, fontWeight:600, marginBottom:2,
                                    background: msg.role === 'user' ? dark.green : dark.greenDim,
                                    color: msg.role === 'user' ? '#fff' : dark.greenText,
                                }}>
                                    {msg.role === 'user' ? 'U' : 'S'}
                                </div>

                                <div style={{
                                    display:'flex', flexDirection:'column', gap:3,
                                    maxWidth:'78%',
                                    alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                }}>
                                    <div style={{
                                        padding:'10px 14px', borderRadius:14, fontSize:13,
                                        lineHeight:1.6,
                                        ...(msg.role === 'user'
                                                ? { background:dark.green, color:'#fff',
                                                    borderBottomRightRadius:3 }
                                                : { background:dark.surfaceHi,
                                                    border:`1px solid ${dark.border}`,
                                                    color:dark.text,
                                                    borderBottomLeftRadius:3 }
                                        ),
                                    }}>
                                        {msg.content}
                                    </div>
                                    <span style={{ fontSize:11, color:dark.textDim,
                                        paddingLeft:2, paddingRight:2 }}>
                    {new Date(msg.createdAt).toLocaleTimeString([],{
                        hour:'2-digit', minute:'2-digit',
                    })}
                  </span>
                                </div>
                            </div>
                        ))}

                        {/* Typing indicator */}
                        {loading && (
                            <div style={{ display:'flex', alignItems:'flex-end', gap:8 }}>
                                <div style={{
                                    width:28, height:28, borderRadius:'50%',
                                    background:dark.greenDim, color:dark.greenText,
                                    display:'flex', alignItems:'center',
                                    justifyContent:'center', fontSize:11, fontWeight:600,
                                }}>S</div>
                                <div style={{
                                    padding:'10px 14px', borderRadius:14,
                                    borderBottomLeftRadius:3,
                                    background:dark.surfaceHi, border:`1px solid ${dark.border}`,
                                    display:'flex', gap:4, alignItems:'center',
                                }}>
                                    {[0,1,2].map(i => (
                                        <span key={i} style={{
                                            width:6, height:6, borderRadius:'50%',
                                            background:dark.greenText, display:'inline-block',
                                            animation:`bounce 0.9s ${i*0.15}s infinite`,
                                        }} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
                <div ref={bottomRef} />
            </div>

            {/* Quick chips */}
            {messages.length > 0 && !loading && (
                <div style={{ display:'flex', gap:6, marginBottom:8,
                    overflowX:'auto', paddingBottom:2 }}>
                    {SUGGESTIONS.slice(0,3).map(s => (
                        <button key={s} onClick={() => handleSend(s)} style={{
                            fontSize:12, padding:'5px 12px', borderRadius:20,
                            border:`1px solid ${dark.borderHi}`,
                            background:dark.surfaceHi, color:dark.greenText,
                            cursor:'pointer', whiteSpace:'nowrap', flexShrink:0,
                        }}>{s}</button>
                    ))}
                </div>
            )}

            {/* Input */}
            <div style={{ display:'flex', gap:8 }}>
        <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Ask about your ${plantLabel}...`}
            disabled={loading}
            style={{
                flex:1, padding:'10px 14px',
                borderRadius:10,
                border:`1px solid ${dark.borderHi}`,
                background:dark.surfaceHi, fontSize:13,
                color:dark.text, resize:'none',
                fontFamily:'inherit', outline:'none',
            }}
        />
                <button
                    onClick={() => handleSend()}
                    disabled={!input.trim() || loading}
                    style={{
                        padding:'10px 18px', borderRadius:10,
                        background: !input.trim() || loading
                            ? dark.greenDim : dark.green,
                        color:'#fff', border:'none', fontSize:13, fontWeight:500,
                        cursor: !input.trim() || loading ? 'not-allowed' : 'pointer',
                        transition:'background 0.15s',
                        display:'flex', alignItems:'center',
                        justifyContent:'center', minWidth:68,
                    }}
                >
                    {loading ? <LoadingSpinner size="sm" /> : 'Send'}
                </button>
            </div>
            <p style={{ fontSize:11, color:dark.textDim,
                textAlign:'center', marginTop:6 }}>
                Enter to send · Shift+Enter for new line
            </p>

            <style>{`
        @keyframes bounce {
          0%,100% { transform:translateY(0); }
          50%      { transform:translateY(-4px); }
        }
      `}</style>
        </div>
    );
}
