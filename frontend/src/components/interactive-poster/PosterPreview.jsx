import React, { useRef } from 'react';

export default function PosterPreview({ poster }) {
    const containerRef = useRef(null);

    if (!poster) {
        return (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', border: '2px dashed var(--border-subtle)', borderRadius: 'var(--border-radius)' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎨</div>
                <h3>No Poster Generated Yet</h3>
                <p style={{ fontSize: '0.9rem', maxWidth: '300px', textAlign: 'center', marginTop: '8px' }}>Send a message to the AI assistant on the left to start designing your masterpiece.</p>
            </div>
        );
    }

    const { background, typography, content, decorations, image } = poster;

    // Compute Background String
    let bgStyle = background.colors[0];
    if (background.type === 'gradient' && background.colors.length > 1) {
        bgStyle = `linear-gradient(${background.angle || '135deg'}, ${background.colors.join(', ')})`;
    }

    // Handle Export visually (Mock implementation for now)
    const handleExport = async (type) => {
        try {
            if (type === 'download') alert("Downloading PNG...");
            if (type === 'schedule') alert("Sent to AI Scheduler Integration!");
            if (type === 'gallery') alert("Saved to Workspace Gallery!");

            // In real life, convert DOM to Canvas here and map logic
        } catch (e) { console.error('Export Failed', e) }
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', background: 'var(--bg-app)', borderRadius: 'var(--border-radius)', overflow: 'hidden' }}>

            {/* Toolbar */}
            <div style={{ width: '100%', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)', borderBottom: '1px solid var(--border-subtle)' }}>
                <div>
                    <span style={{ fontWeight: 600 }}>Live Preview</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '12px' }}>v{poster.version || 1} • {poster.theme}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary" onClick={() => handleExport('download')} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>⬇ Download</button>
                    <button className="btn btn-secondary" onClick={() => handleExport('gallery')} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>⭐ Save</button>
                    <button className="btn btn-primary" onClick={() => handleExport('schedule')} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>📅 Schedule</button>
                </div>
            </div>

            {/* Canvas Wrap */}
            <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px', overflow: 'auto' }}>
                <div
                    ref={containerRef}
                    style={{
                        width: '400px',
                        aspectRatio: '3/4',
                        background: bgStyle,
                        position: 'relative',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '40px',
                        justifyContent: poster.layout === 'centered' ? 'center' : 'flex-start',
                        textAlign: poster.layout === 'centered' ? 'center' : 'left',
                        transition: 'all 0.3s ease-in-out'
                    }}>
                    {/* Title & Subtitle */}
                    <div style={{ zIndex: 10, position: 'relative' }}>
                        <h1 style={{
                            fontFamily: typography.fontFamily,
                            color: typography.textColor,
                            fontSize: typography.titleSize,
                            margin: '0 0 16px 0',
                            lineHeight: '1.1',
                            transition: 'all 0.3s ease-in-out'
                        }}>
                            {content.title}
                        </h1>
                        <h3 style={{
                            fontFamily: typography.fontFamily,
                            color: typography.textColor,
                            fontSize: typography.subtitleSize,
                            fontWeight: 400,
                            opacity: 0.9,
                            margin: 0,
                            transition: 'all 0.3s ease-in-out'
                        }}>
                            {content.subtitle}
                        </h3>
                    </div>

                    {/* Dynamic Image Layer */}
                    {image && (
                        <div style={{ zIndex: 5, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '16px', marginBottom: '80px' }}>
                            <img
                                src={image}
                                alt="AI Generated Graphic"
                                style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '8px', boxShadow: '0 10px 20px rgba(0,0,0,0.2)' }}
                            />
                        </div>
                    )}

                    {/* Event Details */}
                    <div style={{
                        zIndex: 10,
                        position: 'absolute',
                        bottom: '40px',
                        left: '40px',
                        right: '40px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderTop: `1px solid ${typography.textColor}40`,
                        paddingTop: '20px',
                        fontFamily: 'Inter, sans-serif',
                        color: typography.textColor,
                        fontSize: '0.85rem'
                    }}>
                        <div>
                            <div style={{ fontWeight: 600, marginBottom: '4px' }}>{content.date}</div>
                            <div style={{ opacity: 0.8 }}>{content.time}</div>
                        </div>
                        <div style={{ textAlign: 'right', maxWidth: '50%' }}>
                            <div style={{ fontWeight: 600 }}>Location</div>
                            <div style={{ opacity: 0.8 }}>{content.location}</div>
                        </div>
                    </div>

                    {/* Decorations Overlay */}
                    {decorations.map((dec, i) => {
                        const props = { position: 'absolute', fontSize: '4rem', opacity: dec.opacity, zIndex: 1 };
                        if (dec.position.includes('top')) props.top = '20px';
                        if (dec.position.includes('bottom')) props.bottom = '120px';
                        if (dec.position.includes('left')) props.left = '20px';
                        if (dec.position.includes('right')) props.right = '20px';

                        let emoji = '✨';
                        if (dec.type === 'flowers') emoji = '🌸';
                        if (dec.type === 'balloons') emoji = '🎈';
                        if (dec.type === 'stars') emoji = '⭐';

                        return <div key={i} style={props}>{emoji}</div>;
                    })}
                </div>
            </div>
        </div>
    );
}
