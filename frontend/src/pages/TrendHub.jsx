import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function TrendHub() {
    const navigate = useNavigate();
    const [news, setNews] = useState([]);
    const [analysis, setAnalysis] = useState(null);
    const [radar, setRadar] = useState([]);
    const [socialTrends, setSocialTrends] = useState(null);
    const [scores, setScores] = useState([]);
    const [opportunities, setOpportunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState('All');

    useEffect(() => {
        fetchData();
    }, [activeCategory]);

    const fetchData = async () => {
        setLoading(true);
        try {
            console.log('Fetching trends from:', activeCategory);
            const newsRes = await api.getTrendingNews(activeCategory);
            const scoresRes = await api.getLiveScores();
            const oppsRes = await api.getAdOpportunities();
            const analysisRes = await api.getTrendAnalysis();
            const radarRes = await api.getLaunchRadar();

            if (newsRes && newsRes.success) setNews(newsRes.data);
            if (scoresRes && scoresRes.success) setScores(scoresRes.data);
            if (oppsRes && oppsRes.success) setOpportunities(oppsRes.data);
            if (analysisRes && analysisRes.success) setAnalysis(analysisRes.data);
            if (radarRes && radarRes.success) setRadar(radarRes.data);
        } catch (error) {
            console.error('Error in fetchData:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAd = (item) => {
        navigate('/automatic', { state: { trendData: item } });
    };

    const categories = ['All', 'Movies', 'OTT', 'Celebrity', 'Sports', 'Technology', 'Marketing'];

    if (loading && news.length === 0) {
        return (
            <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
                <div className="loader">Synchronizing Global Intelligence...</div>
            </div>
        );
    }

    return (
        <div className="page-content" style={{ padding: '20px 40px' }}>
            {/* 1. Entertainment Ticker */}
            <div style={{ background: '#111218', color: 'white', padding: '10px 0', marginBottom: 30, borderRadius: 12, overflow: 'hidden', whiteSpace: 'nowrap', borderLeft: '3px solid var(--accent)' }}>
                <div style={{ display: 'inline-block', animation: 'ticker 60s linear infinite' }}>
                    {news.map(n => (
                        <span key={n.id} style={{ margin: '0 40px', fontWeight: 600, color: '#e5e7eb' }}>
                            🔥 {n.headline.toUpperCase()} — {n.source}
                        </span>
                    ))}
                    {/* Duplicate for seamless scroll */}
                    {news.map(n => (
                        <span key={'dupe_' + n.id} style={{ margin: '0 40px', fontWeight: 600, color: '#e5e7eb' }}>
                            🔥 {n.headline.toUpperCase()} — {n.source}
                        </span>
                    ))}
                </div>
            </div>

            <style>{`
                @keyframes ticker {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .opportunity-card:hover { transform: translateY(-5px); border-color: var(--accent-blue) !important; }
            `}</style>

            <header style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: 8, background: 'linear-gradient(to right, #ffffff, var(--accent-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Trend Intelligence</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                    Autonomous news extraction, entity tracking, and one-click ad activation.
                </p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 30, alignItems: 'start' }}>
                {/* Left Column: News & Scores */}
                <div>
                    {/* Live Score Widgets */}
                    <div style={{ marginBottom: 30 }}>
                        <h3 style={{ marginBottom: 16, fontSize: '0.9rem', color: 'var(--text-muted)', letterSpacing: '1px' }}>LIVE SPORTS HUB</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
                            {scores.map(s => (
                                <div key={s.id} style={{ background: 'var(--bg-card)', padding: 16, borderRadius: 16, border: '1px solid var(--border-subtle)', position: 'relative' }}>
                                    <div style={{ position: 'absolute', top: 12, right: 12, width: 6, height: 6, background: '#ff4757', borderRadius: '50%', boxShadow: '0 0 10px #ff4757' }} />
                                    <div style={{ fontSize: '0.7rem', color: 'var(--accent-blue)', fontWeight: 700, marginBottom: 4 }}>{s.league}</div>
                                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 2 }}>{s.teams}</div>
                                    <div style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 900, marginBottom: 8 }}>{s.score}</div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>{s.status}</span>
                                        <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>{s.sentiment} Sentiment</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* News Feed */}
                    <div style={{ display: 'flex', gap: 8, marginBottom: 20, overflowX: 'auto', paddingBottom: 6 }}>
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                style={{
                                    padding: '8px 20px',
                                    borderRadius: 30,
                                    border: '1px solid var(--border-subtle)',
                                    background: activeCategory === cat ? 'var(--accent-blue)' : 'var(--bg-card)',
                                    color: activeCategory === cat ? 'white' : 'var(--text-secondary)',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                    transition: 'all 0.3s'
                                }}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
                        {news.map(item => (
                            <div key={item.id} style={{ background: 'var(--bg-card)', borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', transition: 'transform 0.3s' }}>
                                <div style={{ height: 160, position: 'relative' }}>
                                    <img
                                        src={item.image}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        onError={e => { e.currentTarget.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80'; e.currentTarget.onerror = null; }}
                                        alt={item.headline}
                                    />
                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}>
                                        <span style={{ background: 'var(--accent-blue)', color: 'white', padding: '3px 8px', borderRadius: 6, fontSize: '0.65rem', fontWeight: 700 }}>{item.category}</span>
                                    </div>
                                </div>
                                <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 8, lineHeight: 1.3 }}>{item.headline}</h3>
                                    <div style={{ background: 'rgba(59,130,246,0.03)', padding: 10, borderRadius: 10, borderLeft: '2px solid var(--accent-blue)', marginBottom: 12 }}>
                                        <p style={{ fontSize: '0.8rem', color: '#fff', fontStyle: 'italic', opacity: 0.85, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.aiSummary}</p>
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                                        {item.hashtags?.map(h => <span key={h} style={{ fontSize: '0.7rem', color: 'var(--accent-blue)' }}>{h}</span>)}
                                    </div>
                                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ fontSize: '0.75rem' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                                <span style={{ width: 5, height: 5, background: 'var(--accent-green)', borderRadius: '50%' }} />
                                                Live • {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>via {item.source}</div>
                                        </div>
                                        <button onClick={() => handleCreateAd(item)} className="btn btn-primary" style={{ borderRadius: 10, padding: '6px 14px', fontSize: '0.8rem' }}>Generate Campaign</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Column: Opportunities & Analytics */}
                <aside style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 20,
                    position: 'sticky',
                    top: '80px',
                    maxHeight: 'calc(100vh - 100px)',
                    overflowY: 'auto',
                    paddingRight: '12px',
                    scrollbarWidth: 'thin',
                }}>
                    {/* Ad Opportunity Feed */}
                    <div style={{ background: 'var(--bg-glass)', borderRadius: 30, padding: 24, border: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h3 style={{ fontSize: '1.1rem' }}>🎯 Ad Opportunity Feed</h3>
                            <span style={{ background: 'var(--accent-green)', width: 8, height: 8, borderRadius: '50%' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {opportunities.map(opp => (
                                <div key={opp.id} className="opportunity-card" style={{ background: 'var(--bg-card)', padding: 16, borderRadius: 20, border: '1px solid var(--border-subtle)', cursor: 'pointer', transition: 'all 0.3s' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: 8 }}>
                                        <span style={{ color: 'var(--accent-purple)', fontWeight: 700 }}>{opp.category.toUpperCase()}</span>
                                        <span style={{ color: opp.urgency === 'High' ? '#ff4757' : 'var(--accent-blue)' }}>{opp.urgency} Urgency</span>
                                    </div>
                                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>{opp.concept}</div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 12 }}>{opp.summary}</p>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Reach: {opp.potentialReach}</span>
                                        <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: '0.7rem' }}>Quick Fix</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Launch Timeline */}
                    <div style={{ background: 'var(--bg-glass)', borderRadius: 30, padding: 24, border: '1px solid var(--border-subtle)' }}>
                        <h3 style={{ marginBottom: 20 }}>🚀 Launch Calendar</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            {radar.map(item => (
                                <div key={item.id} style={{ display: 'flex', gap: 16 }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: '1.2rem', fontWeight: 900 }}>{new Date(item.date).getDate()}</div>
                                        <div style={{ fontSize: '0.65rem', color: 'var(--accent-blue)', fontWeight: 700 }}>{new Date(item.date).toLocaleString('default', { month: 'short' }).toUpperCase()}</div>
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{item.title}</div>
                                        <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>{item.type} • T-Minus {Math.ceil((new Date(item.date) - new Date()) / (1000 * 60 * 60 * 24))} Days</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* AI Predictions */}
                    <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', borderRadius: 30, padding: 24, color: 'white' }}>
                        <h3 style={{ marginBottom: 20, fontSize: '1.1rem' }}>🤖 AI Trend Analysis</h3>
                        {analysis && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                {analysis.predictions.map(p => (
                                    <div key={p.topic}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 6 }}>
                                            <span>{p.topic}</span>
                                            <span style={{ color: 'var(--accent-green)' }}>+{p.engagementRate}</span>
                                        </div>
                                        <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3 }}>
                                            <div style={{ width: p.engagementRate, height: '100%', background: 'var(--accent-blue)', borderRadius: 3 }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
}
