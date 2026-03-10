import { useState, useRef, useEffect } from 'react';

const API = 'http://localhost:5000/api/interactive-poster';

const INITIAL_MESSAGES = [
    {
        role: 'ai',
        text: 'Welcome. I am your AI Design Assistant. Describe the poster you want to create — include theme, occasion, style, or any specific details.',
    },
];

const SUGGESTIONS = [
    'Create a corporate event poster',
    'Make a birthday celebration design',
    'Design a product launch poster',
];

export default function InteractiveMode() {
    const [messages, setMessages] = useState(INITIAL_MESSAGES);
    const [input, setInput] = useState('');
    const [poster, setPoster] = useState(null);
    const [loading, setLoading] = useState(false);
    const [sessionId] = useState(() => `session_${Date.now()}`);
    const bottomRef = useRef(null);

    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const send = async (text) => {
        const msg = text || input.trim();
        if (!msg || loading) return;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: msg }]);
        setLoading(true);
        try {
            const res = await fetch(`${API}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: msg, sessionId }),
            });
            const data = await res.json();
            if (data.poster) setPoster(data.poster);
            setMessages(prev => [...prev, { role: 'ai', text: data.reply || 'Poster updated.' }]);
        } catch {
            setMessages(prev => [...prev, { role: 'ai', text: 'Something went wrong. Please try again.' }]);
        } finally { setLoading(false); }
    };

    const undo = async () => {
        try {
            const res = await fetch(`${API}/undo`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId }),
            });
            const data = await res.json();
            if (data.poster) setPoster(data.poster);
            setMessages(prev => [...prev, { role: 'ai', text: 'Reverted to the previous version.' }]);
        } catch { /* silent */ }
    };

    return (
        <div className="page-content" style={{ height: 'calc(100vh - 0px)', display: 'flex', flexDirection: 'column', padding: 0 }}>
            {/* Top bar */}
            <div style={{
                padding: '14px 28px',
                borderBottom: '1px solid var(--border)',
                background: 'var(--bg-card)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                flexShrink: 0,
            }}>
                <div>
                    <h1 style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Interactive AI Creator</h1>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>Design a professional poster through conversation</p>
                </div>
                <button onClick={undo} className="btn btn-secondary btn-sm" disabled={!poster}>
                    <UndoIcon /> Undo
                </button>
            </div>

            {/* Content */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

                {/* Left — Chat */}
                <div style={{
                    width: '42%', minWidth: 340, borderRight: '1px solid var(--border)',
                    display: 'flex', flexDirection: 'column', background: 'var(--bg-app)',
                }}>
                    {/* Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '20px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {messages.map((m, i) => (
                            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: m.role === 'user' ? 'flex-end' : 'flex-start', gap: 4 }}>
                                {m.role === 'ai' && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 2 }}>
                                        <div style={{ width: 24, height: 24, borderRadius: 6, background: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L9.1 9.1 2 12l7.1 2.9L12 22l2.9-7.1L22 12l-7.1-2.9L12 2z" /></svg>
                                        </div>
                                        <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>AI Designer</span>
                                    </div>
                                )}
                                <div className={m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>{m.text}</div>
                            </div>
                        ))}
                        {loading && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 24, height: 24, borderRadius: 6, background: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L9.1 9.1 2 12l7.1 2.9L12 22l2.9-7.1L22 12l-7.1-2.9L12 2z" /></svg>
                                </div>
                                <div className="chat-bubble-ai" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                                    <div className="dot-pulse" />
                                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Generating...</span>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Suggestions */}
                    {!poster && (
                        <div style={{ padding: '10px 18px 8px', display: 'flex', gap: 8, flexWrap: 'wrap', borderTop: '1px solid var(--border)', background: 'var(--bg-card)' }}>
                            {SUGGESTIONS.map(s => (
                                <button key={s} className="suggestion-pill" onClick={() => send(s)}>{s}</button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div className="chat-input-bar">
                        <input
                            className="input-field"
                            style={{ flex: 1, background: 'var(--bg-input)' }}
                            placeholder="Describe your poster..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
                            disabled={loading}
                        />
                        <button className="btn btn-primary" onClick={() => send()} disabled={loading || !input.trim()}>
                            <SendIcon /> Send
                        </button>
                    </div>
                </div>

                {/* Right — Preview */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-app)', overflow: 'hidden' }}>
                    {poster ? <PosterCanvas poster={poster} /> : <EmptyPreview />}
                </div>
            </div>
        </div>
    );
}

/* ── Poster Canvas ── */
function PosterCanvas({ poster }) {
    const { background, typography, content, decorations, image, version, theme } = poster;
    let bg = background?.colors?.[0] || '#fff';
    if (background?.type === 'gradient' && background.colors?.length > 1) {
        bg = `linear-gradient(${background.angle || '135deg'}, ${background.colors.join(', ')})`;
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Toolbar */}
            <div style={{ padding: '12px 20px', background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Live Preview</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'var(--bg-input)', padding: '2px 8px', borderRadius: 999, border: '1px solid var(--border)' }}>v{version || 1} · {theme}</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => alert('Download coming soon.')}>
                        <DownloadIcon /> Export
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => alert('Sent to scheduler!')}>
                        <CalendarIcon /> Schedule
                    </button>
                </div>
            </div>

            {/* Canvas */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, overflow: 'auto' }}>
                <div style={{
                    width: 380, aspectRatio: '3/4',
                    background: bg, borderRadius: 12,
                    boxShadow: '0 24px 60px rgba(0,0,0,0.18), 0 4px 12px rgba(0,0,0,0.1)',
                    display: 'flex', flexDirection: 'column',
                    padding: '40px 36px', position: 'relative', overflow: 'hidden',
                    justifyContent: 'center', textAlign: 'center',
                    transition: 'all 0.3s ease',
                }}>
                    <h1 style={{ fontFamily: typography?.fontFamily || 'Inter', color: typography?.textColor || '#111', fontSize: typography?.titleSize || '2.5rem', margin: '0 0 12px', lineHeight: 1.1 }}>
                        {content?.title || 'Your Poster'}
                    </h1>
                    <p style={{ fontFamily: typography?.fontFamily, color: typography?.textColor || '#111', fontSize: typography?.subtitleSize || '1rem', opacity: 0.8, margin: 0 }}>
                        {content?.subtitle}
                    </p>
                    {image && (
                        <div style={{ margin: '18px 0 80px', borderRadius: 8, overflow: 'hidden', boxShadow: '0 8px 20px rgba(0,0,0,0.15)' }}>
                            <img src={image} alt="Design asset" style={{ width: '100%', maxHeight: 180, objectFit: 'cover' }} />
                        </div>
                    )}
                    <div style={{ position: 'absolute', bottom: 36, left: 36, right: 36, display: 'flex', justifyContent: 'space-between', borderTop: `1px solid ${typography?.textColor || '#111'}30`, paddingTop: 16, fontFamily: 'Inter', color: typography?.textColor || '#111', fontSize: '0.8rem' }}>
                        <div>
                            <div style={{ fontWeight: 600, marginBottom: 2 }}>{content?.date}</div>
                            <div style={{ opacity: 0.7 }}>{content?.time}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 600 }}>Location</div>
                            <div style={{ opacity: 0.7 }}>{content?.location}</div>
                        </div>
                    </div>
                    {decorations?.map((dec, i) => {
                        const pos = {};
                        if (dec.position?.includes('top')) pos.top = 16;
                        if (dec.position?.includes('bottom')) pos.bottom = 100;
                        if (dec.position?.includes('left')) pos.left = 16;
                        if (dec.position?.includes('right')) pos.right = 16;
                        return <div key={i} style={{ position: 'absolute', fontSize: '2.5rem', opacity: dec.opacity || 0.6, zIndex: 1, ...pos }}>•</div>;
                    })}
                </div>
            </div>
        </div>
    );
}

function EmptyPreview() {
    return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
            <div style={{ width: 280, aspectRatio: '3/4', border: '2px dashed var(--border-mid)', borderRadius: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, color: 'var(--text-muted)' }}>
                <ImageIcon size={36} />
                <div style={{ textAlign: 'center' }}>
                    <p style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>No Poster Yet</p>
                    <p style={{ fontSize: '0.8rem' }}>Start a conversation on the left<br />to generate your design.</p>
                </div>
            </div>
        </div>
    );
}

/* ── SVG Icons ── */
function UndoIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 14 4 9 9 4" /><path d="M20 20v-7a4 4 0 0 0-4-4H4" /></svg>; }
function SendIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>; }
function DownloadIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>; }
function CalendarIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>; }
function ImageIcon({ size = 24 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>; }
