import { useState, useEffect } from 'react';
import api from '../services/api';

function LineChart({ data, field, color }) {
  const max = Math.max(...data.map(d => d[field]));
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - (d[field] / max) * 85;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: '100%', height: 120 }}>
      <defs>
        <linearGradient id={`grad-${field}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <polyline fill="none" stroke={color} strokeWidth="2.5" points={points} strokeLinecap="round" strokeLinejoin="round" />
      <polygon fill={`url(#grad-${field})`} points={`0,100 ${points} 100,100`} />
      {data.map((d, i) => {
        const x = (i / (data.length - 1)) * 100;
        const y = 100 - (d[field] / max) * 85;
        return <circle key={i} cx={x} cy={y} r="2" fill={color} />;
      })}
    </svg>
  );
}

function DonutChart({ data, size = 160 }) {
  const total = data.reduce((s, d) => s + d.percentage, 0);
  let offset = 0;
  const radius = 45;
  const circumference = 2 * Math.PI * radius;

  return (
    <svg width={size} height={size} viewBox="0 0 110 110">
      {data.map((d, i) => {
        const dash = (d.percentage / total) * circumference;
        const gap = circumference - dash;
        const segment = (
          <circle key={i} cx="55" cy="55" r={radius} fill="none"
            stroke={d.color} strokeWidth="14"
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset}
            style={{ transform: 'rotate(-90deg)', transformOrigin: '55px 55px', transition: 'stroke-dasharray 1s ease' }}
          />
        );
        offset += dash;
        return segment;
      })}
      <text x="55" y="50" textAnchor="middle" fill="#f1f5f9" fontSize="11" fontWeight="bold" fontFamily="Outfit, sans-serif">Total</text>
      <text x="55" y="65" textAnchor="middle" fill="#94a3b8" fontSize="9">Reach</text>
    </svg>
  );
}

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [perfData, setPerfData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAnalyticsOverview(), api.getCampaignAnalytics(1)]).then(([o, p]) => {
      setOverview(o);
      if (p?.performance_data) setPerfData(p.performance_data);
      setLoading(false);
    });
  }, []);

  const platformColors = ['#3b82f6', '#8b5cf6', '#06b6d4'];

  const insightCards = [
    { icon: '⏰', title: 'Best Posting Time', value: '6 PM – 9 PM', desc: 'Peak audience engagement window' },
    { icon: '🎨', title: 'Top Color Theme', value: 'Deep Purple & Gold', desc: '23% higher click-through rate' },
    { icon: '📝', title: 'Best Caption Length', value: '50–100 chars', desc: 'Optimal for Instagram engagement' },
    { icon: '📅', title: 'Top Performing Day', value: 'Wednesday', desc: 'Highest conversion rate' },
  ];

  return (
    <div className="page-content">
      <style>{`
        .analytics-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin-bottom: 28px; }
        .analytics-metric { padding: 24px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); position: relative; overflow: hidden; transition: all 0.25s ease; }
        .analytics-metric:hover { border-color: var(--border-accent); transform: translateY(-2px); box-shadow: var(--shadow-glow-blue); }
        .analytics-metric-label { font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 8px; }
        .analytics-metric-value { font-family: var(--font-display); font-size: 1.75rem; font-weight: 700; margin-bottom: 4px; }
        .analytics-metric-sub { font-size: 0.75rem; color: var(--accent-green); }
        .chart-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 24px; margin-bottom: 24px; }
        .chart-card h3 { font-size: 0.95rem; font-weight: 600; margin-bottom: 6px; color: var(--text-secondary); letter-spacing: 0.3px; }
        .chart-card .chart-title { font-size: 1.1rem; font-weight: 600; color: var(--text-primary); margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
        .chart-x-labels { display: flex; justify-content: space-between; margin-top: 4px; padding: 0 2px; }
        .chart-x-label { font-size: 0.7rem; color: var(--text-muted); }
        .charts-row { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; margin-bottom: 24px; }
        .platform-legend { display: flex; flex-direction: column; gap: 14px; padding: 8px 0; }
        .legend-item { display: flex; align-items: center; gap: 12px; }
        .legend-dot { width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0; }
        .legend-label { font-size: 0.875rem; flex: 1; }
        .legend-pct { font-size: 0.875rem; font-weight: 600; color: var(--text-primary); }
        .insights-section { margin-bottom: 24px; }
        .insights-section h2 { font-size: 1.1rem; font-weight: 600; margin-bottom: 16px; }
        .insights-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
        .insight-card { padding: 24px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); transition: all 0.25s ease; }
        .insight-card:hover { border-color: var(--border-accent); transform: translateY(-2px); }
        .insight-icon { font-size: 1.5rem; margin-bottom: 12px; display: block; }
        .insight-title { font-size: 0.8rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); margin-bottom: 6px; }
        .insight-value { font-size: 1.1rem; font-weight: 700; color: var(--accent-blue); margin-bottom: 4px; }
        .insight-desc { font-size: 0.8rem; color: var(--text-secondary); }
        .recs-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 24px; }
        .recs-card h2 { font-size: 1.1rem; font-weight: 600; margin-bottom: 16px; }
        .rec-item { display: flex; align-items: flex-start; gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--border-subtle); }
        .rec-item:last-child { border-bottom: none; padding-bottom: 0; }
        .rec-bullet { width: 8px; height: 8px; border-radius: 50%; background: var(--accent-green); flex-shrink: 0; margin-top: 6px; }
        .rec-text { font-size: 0.875rem; color: var(--text-secondary); line-height: 1.5; }
        @media (max-width: 768px) { .charts-row { grid-template-columns: 1fr; } }
      `}</style>

      <div className="page-header">
        <h1 className="page-title">📈 Campaign Analytics</h1>
        <p className="page-subtitle">Performance metrics and AI-powered insights</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading analytics...</div>
      ) : (
        <>
          {/* Top Metrics */}
          <div className="analytics-grid">
            {[
              { label: 'Total Views', value: overview?.total_views?.toLocaleString(), sub: '↑ 18% vs last month', color: '#3b82f6' },
              { label: 'Total Clicks', value: overview?.total_clicks?.toLocaleString(), sub: '↑ 12% vs last month', color: '#8b5cf6' },
              { label: 'Avg Engagement', value: overview?.avg_engagement, sub: '↑ 5% vs last month', color: '#06b6d4' },
              { label: 'Average CTR', value: overview?.avg_ctr, sub: '↑ 8% vs last month', color: '#10b981' },
              { label: 'Total Campaigns', value: overview?.total_campaigns, sub: `${overview?.active_campaigns} active`, color: '#f59e0b' },
              { label: 'Total Ads', value: overview?.total_ads, sub: 'Across all campaigns', color: '#ec4899' },
            ].map((m, i) => (
              <div className="analytics-metric animate-fade-in-up" key={i} style={{ animationDelay: `${i * 0.07}s` }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: m.color }} />
                <div className="analytics-metric-label">{m.label}</div>
                <div className="analytics-metric-value" style={{ color: m.color }}>{m.value}</div>
                <div className="analytics-metric-sub">{m.sub}</div>
              </div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="charts-row">
            {/* Line Chart */}
            <div className="chart-card animate-fade-in-up delay-300">
              <div className="chart-title">
                Views Over 7 Days
                <span className="badge badge-blue">Live</span>
              </div>
              {perfData.length > 0 && (
                <>
                  <LineChart data={perfData} field="views" color="#3b82f6" />
                  <div className="chart-x-labels">
                    {perfData.map((d, i) => (
                      <span className="chart-x-label" key={i}>{d.date?.slice(5)}</span>
                    ))}
                  </div>
                </>
              )}
              <div style={{ marginTop: 20 }}>
                <div className="chart-title" style={{ marginBottom: 8 }}>Clicks Over 7 Days</div>
                {perfData.length > 0 && (
                  <>
                    <LineChart data={perfData} field="clicks" color="#8b5cf6" />
                    <div className="chart-x-labels">
                      {perfData.map((d, i) => (
                        <span className="chart-x-label" key={i}>{d.date?.slice(5)}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Donut Chart */}
            <div className="chart-card animate-fade-in-up delay-400">
              <div className="chart-title">Platform Breakdown</div>
              {overview?.platform_breakdown && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
                  <DonutChart
                    data={overview.platform_breakdown.map((p, i) => ({ ...p, color: platformColors[i] }))}
                  />
                  <div className="platform-legend">
                    {overview.platform_breakdown.map((p, i) => (
                      <div className="legend-item" key={i}>
                        <div className="legend-dot" style={{ background: platformColors[i] }} />
                        <span className="legend-label">{p.platform}</span>
                        <span className="legend-pct">{p.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* AI Insights */}
          <div className="insights-section">
            <h2>🧠 AI Performance Insights</h2>
            <div className="insights-grid">
              {insightCards.map((card, i) => (
                <div className="insight-card animate-fade-in-up" key={i} style={{ animationDelay: `${i * 0.08}s` }}>
                  <span className="insight-icon">{card.icon}</span>
                  <div className="insight-title">{card.title}</div>
                  <div className="insight-value">{card.value}</div>
                  <div className="insight-desc">{card.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="recs-card animate-fade-in-up delay-500">
            <h2>💡 AI Recommendations</h2>
            {[
              'Post more content during evening hours (6–9 PM) for maximum engagement',
              'Use warm color themes – they show 23% higher click-through rates',
              'Keep Instagram captions under 100 characters for best results',
              'Video content outperforms static images by 35% on average',
              'Add clear call-to-action buttons to increase conversion by 18%',
            ].map((rec, i) => (
              <div className="rec-item" key={i}>
                <div className="rec-bullet" />
                <div className="rec-text">{rec}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
