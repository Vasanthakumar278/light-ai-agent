import { Link } from 'react-router-dom';

const STATS = [
  { label: 'Posters Created', value: '0', change: null, icon: <ImageIcon /> },
  { label: 'Active Campaigns', value: '0', change: null, icon: <BroadcastIcon /> },
  { label: 'Scheduled Posts', value: '0', change: null, icon: <CalendarIcon /> },
  { label: 'AI Generations', value: '0', change: null, icon: <SparkIcon /> },
];

const QUICK_ACTIONS = [
  { to: '/manual', label: 'Manual Poster', desc: 'Design from scratch', icon: <PencilIcon />, color: '#111218' },
  { to: '/automatic', label: 'AI Auto Generate', desc: 'Let AI create for you', icon: <SparkIcon />, color: '#2563eb' },
  { to: '/interactive', label: 'Interactive AI', desc: 'Chat-based design', icon: <ChatIcon />, color: '#7c3aed' },
  { to: '/poster-scheduler', label: 'AI Scheduler', desc: 'Automate posting', icon: <CalendarIcon />, color: '#16a34a' },
  { to: '/demo', label: 'Demo Simulation', desc: 'See live preview', icon: <PlayIcon />, color: '#d97706' },
  { to: '/analytics', label: 'View Analytics', desc: 'Track performance', icon: <AnalyticsIcon />, color: '#0f172a' },
];

export default function Dashboard() {
  return (
    <div className="page-content">
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your AI advertising workspace</p>
        </div>
        <Link to="/manual" className="btn btn-primary btn-lg">
          <PencilIcon /> New Poster
        </Link>
      </div>

      {/* Stats row */}
      <div className="stats-row animate-fade-in-up">
        {STATS.map((s, i) => (
          <div className="stat-card animate-fade-in-up" key={s.label} style={{ animationDelay: `${i * 0.06}s` }}>
            <div className="stat-card-icon">{s.icon}</div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="section-panel animate-fade-in-up delay-200" style={{ marginBottom: 24 }}>
        <div className="section-header">
          <span className="section-title">Quick Actions</span>
          <span className="badge badge-gray">6 tools</span>
        </div>
        <div className="section-body">
          <div className="grid-3" style={{ gap: 14 }}>
            {QUICK_ACTIONS.map((a) => (
              <Link
                key={a.to}
                to={a.to}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 16px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--border-radius)',
                  textDecoration: 'none',
                  transition: 'all var(--dur-normal) var(--ease)',
                  boxShadow: 'var(--shadow-xs)',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-dark)'; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = 'var(--shadow-xs)'; }}
              >
                <div style={{ width: 38, height: 38, borderRadius: 9, background: a.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#fff' }}>
                  {a.icon}
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{a.label}</div>
                  <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: 2 }}>{a.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Two-column bottom row */}
      <div className="grid-2 animate-fade-in-up delay-300">
        {/* Recent Activity */}
        <div className="section-panel">
          <div className="section-header">
            <span className="section-title">Recent Activity</span>
          </div>
          <div className="section-body">
            <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              <ActivityIcon style={{ margin: '0 auto 12px', opacity: 0.35 }} size={32} />
              <p style={{ fontSize: '0.875rem' }}>No recent activity yet.</p>
              <p style={{ fontSize: '0.8rem', marginTop: 4 }}>Create your first poster to get started.</p>
            </div>
          </div>
        </div>

        {/* AI Status */}
        <div className="section-panel">
          <div className="section-header">
            <span className="section-title">System Status</span>
            <span className="badge badge-green">All Systems Operational</span>
          </div>
          <div className="section-body">
            {[
              { label: 'AI Poster Engine', ok: true },
              { label: 'Auto Scheduler', ok: true },
              { label: 'Interactive AI Chat', ok: true },
              { label: 'Trend Data Feed', ok: true },
              { label: 'Analytics Service', ok: true },
            ].map((item) => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.865rem', color: 'var(--text-secondary)' }}>{item.label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className={`status-dot ${item.ok ? 'active' : 'error'}`} />
                  <span style={{ fontSize: '0.775rem', color: item.ok ? 'var(--green)' : 'var(--red)' }}>{item.ok ? 'Online' : 'Offline'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Icons ── */
function ImageIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>; }
function BroadcastIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 0 1 0 8" /><path d="M6 8a6 6 0 0 0 0 8" /><circle cx="12" cy="12" r="2" /><path d="M15.54 5.09a9 9 0 0 1 0 13.82" /><path d="M8.46 5.09a9 9 0 0 0 0 13.82" /></svg>; }
function CalendarIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>; }
function SparkIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L9.1 9.1 2 12l7.1 2.9L12 22l2.9-7.1L22 12l-7.1-2.9L12 2z" /></svg>; }
function PencilIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>; }
function ChatIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>; }
function PlayIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" /></svg>; }
function AnalyticsIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>; }
function ActivityIcon({ size = 24, style }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={style}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>; }
