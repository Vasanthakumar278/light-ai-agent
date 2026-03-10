import React, { useState, useRef, useEffect } from 'react';

export default function ChatInterface({ onPosterUpdate, currentPosterId }) {
    const [messages, setMessages] = useState([
        { role: 'ai', text: 'Hello! I am your AI Design Assistant. What kind of poster would you like to create today?' }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [suggestions, setSuggestions] = useState(['Create a modern tech event poster', 'Make a wedding invitation', 'Design a corporate flyer']);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = async (text = input) => {
        if (!text.trim()) return;

        // Optimistic UI update
        setMessages(prev => [...prev, { role: 'user', text }]);
        setInput('');
        setIsTyping(true);
        setSuggestions([]);

        try {
            // Determine if we need to generate new or edit existing
            const isGeneratingNew = !currentPosterId;

            const response = await fetch('http://localhost:5000/api/interactive-poster/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text, isGeneratingNew })
            });

            const data = await response.json();

            setMessages(prev => [...prev, { role: 'ai', text: data.aiResponse }]);

            if (data.suggestions) {
                setSuggestions(data.suggestions);
            }

            if (data.success && data.poster) {
                onPosterUpdate(data.poster);
            }

        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, { role: 'ai', text: 'Sorry, I am having trouble connecting to my design services right now.' }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSend();
    };

    const handleUndo = async () => {
        setIsTyping(true);
        try {
            const response = await fetch('http://localhost:5000/api/interactive-poster/undo', { method: 'POST' });
            const data = await response.json();
            setMessages(prev => [...prev, { role: 'ai', text: data.aiResponse }]);
            if (data.poster) {
                onPosterUpdate(data.poster);
            }
        } catch (err) {
            console.error('Undo error', err);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="chat-interface-container" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-card)', borderRadius: 'var(--border-radius)', border: '1px solid var(--border-subtle)', overflow: 'hidden' }}>

            {/* Undo Header */}
            <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-glass)' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>🤖 AI Designer Bot</span>
                <button onClick={handleUndo} className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.8rem' }} disabled={!currentPosterId || isTyping}>↩ Undo Last</button>
            </div>

            {/* Messages Window */}
            <div className="chat-messages" style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {messages.map((msg, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                        <div style={{
                            maxWidth: '80%', padding: '12px 16px', borderRadius: '16px',
                            background: msg.role === 'user' ? 'var(--accent-blue)' : 'var(--bg-glass)',
                            color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                            borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
                            borderBottomLeftRadius: msg.role === 'ai' ? '4px' : '16px',
                            fontSize: '0.95rem', lineHeight: '1.5'
                        }}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                        <div style={{ padding: '12px 16px', borderRadius: '16px', background: 'var(--bg-glass)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            AI is designing...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && !isTyping && (
                <div style={{ padding: '0 20px 10px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {suggestions.map((sug, i) => (
                        <button key={i} onClick={() => handleSend(sug)} className="suggestion-pill" style={{
                            background: 'transparent', border: '1px solid var(--border-accent)', color: 'var(--text-secondary)',
                            padding: '6px 12px', borderRadius: '100px', fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s'
                        }}
                            onMouseOver={(e) => { e.currentTarget.style.background = 'var(--bg-glass-hover)'; e.currentTarget.style.color = 'var(--text-primary)' }}
                            onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)' }}
                        >
                            ✨ {sug}
                        </button>
                    ))}
                </div>
            )}

            {/* Input Area */}
            <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-app)', display: 'flex', gap: '12px' }}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Type your design instructions here..."
                    style={{ flex: 1, padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-card)', color: 'var(--text-primary)', outline: 'none' }}
                    disabled={isTyping}
                />
                <button onClick={() => handleSend()} className="btn btn-primary" disabled={isTyping || !input.trim()} style={{ padding: '0 24px' }}>
                    Send
                </button>
            </div>
        </div>
    );
}
