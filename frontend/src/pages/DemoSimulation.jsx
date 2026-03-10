import { useState } from 'react';
import api from '../services/api';

const DEMO_STEPS = [
  { icon: '🎨', title: 'Ad Created', desc: 'AI generates headline, captions, color palette and layout based on your product.', color: '#3b82f6' },
  { icon: '🎯', title: 'Audience Selected', desc: 'AI analyzes product details to identify ideal target demographics and interests.', color: '#8b5cf6' },
  { icon: '📱', title: 'Platforms Adapted', desc: 'Ad automatically reformatted for Instagram (1:1), YouTube (16:9), and Facebook (banner).', color: '#06b6d4' },
  { icon: '📅', title: 'Campaign Scheduled', desc: 'AI determines optimal posting times based on engagement patterns and audience behavior.', color: '#10b981' },
  { icon: '📈', title: 'Performance Improved', desc: 'AI continuously tracks metrics and automatically adjusts future campaigns for better results.', color: '#f59e0b' },
];

export default function DemoSimulation() {
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState([]);
  const [activeStep, setActiveStep] = useState(-1);
  const [result, setResult] = useState(null);
  const [form, setForm] = useState({ product_name: 'FitTrack Pro', product_description: 'AI-powered fitness tracker with health monitoring', target_goal: 'Increase app downloads', platforms: ['instagram', 'youtube', 'facebook'], ads_per_day: 3 });

  const runSimulation = async () => {
    setRunning(true);
    setCompleted([]);
    setActiveStep(-1);
    setResult(null);

    for (let i = 0; i < DEMO_STEPS.length; i++) {
      setActiveStep(i);
      await new Promise(r => setTimeout(r, 1800));
      setCompleted(prev => [...prev, i]);
    }

    const res = await api.runSimulation(form);
    setResult(res);
    setActiveStep(-1);
    setRunning(false);
  };

  const reset = () => {
    setRunning(false);
    setCompleted([]);
    setActiveStep(-1);
    setResult(null);
  };

  return (
    <div className="page-content">
      <style>{`
        .demo-layout { display: grid; grid-template-columns: 380px 1fr; gap: 24px; align-items: start; }
        .demo-config { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 28px; }
        .demo-config h2 { font-size: 1.1rem; font-weight: 600; margin-bottom: 20px; }
        .demo-run-btn { width: 100%; padding: 18px; background: var(--gradient-primary); color: white; border: none; border-radius: var(--border-radius-sm); font-size: 1.1rem; font-weight: 700; cursor: pointer; transition: all 0.3s ease; display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 24px; }
        .demo-run-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(59,130,246,0.4); }
        .demo-run-btn:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
        .demo-pipeline { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 28px; }
        .pipeline-title { font-size: 1.1rem; font-weight: 600; margin-bottom: 24px; display: flex; align-items: center; gap: 10px; }
        .pipeline-steps { display: flex; flex-direction: column; gap: 0; }
        .pipeline-step { display: flex; gap: 20px; align-items: flex-start; position: relative; }
        .pipeline-step:not(:last-child)::after { content: ''; position: absolute; left: 23px; top: 52px; width: 2px; height: calc(100% - 52px + 20px); background: var(--border-subtle); transition: background 0.5s ease; z-index: 0; }
        .pipeline-step.completed:not(:last-child)::after { background: var(--accent-blue); }
        .step-icon-wrapper { width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; border: 2px solid var(--border-subtle); background: var(--bg-secondary); flex-shrink: 0; position: relative; z-index: 1; transition: all 0.5s ease; }
        .pipeline-step.active .step-icon-wrapper { border-color: var(--accent-blue); box-shadow: 0 0 20px rgba(59,130,246,0.4); animation: pulse-glow 1s ease infinite; }
        .pipeline-step.completed .step-icon-wrapper { background: var(--accent-blue); border-color: var(--accent-blue); font-size: 1rem; }
        .step-body { padding-bottom: 32px; flex: 1; }
        .step-title { font-weight: 600; font-size: 1rem; margin-bottom: 6px; display: flex; align-items: center; gap: 10px; }
        .step-desc { font-size: 0.875rem; color: var(--text-secondary); line-height: 1.6; }
        .step-badge { padding: 3px 10px; border-radius: 100px; font-size: 0.7rem; font-weight: 600; }
        .progress-bar-wrap { height: 6px; background: var(--bg-glass); border-radius: 3px; overflow: hidden; margin-top: 10px; }
        .progress-bar-fill { height: 100%; border-radius: 3px; background: var(--gradient-primary); transition: width 1.5s ease; }
        .result-card { margin-top: 24px; padding: 24px; background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.3); border-radius: var(--border-radius); animation: fadeInUp 0.5s ease; }
        .result-card h3 { color: var(--accent-green); margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
        .result-summary { font-size: 0.925rem; color: var(--text-secondary); line-height: 1.6; margin-bottom: 16px; }
        .result-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .result-metric { padding: 14px; background: var(--bg-card); border-radius: var(--border-radius-sm); text-align: center; border: 1px solid var(--border-subtle); }
        .result-metric-value { font-family: var(--font-display); font-size: 1.25rem; font-weight: 700; color: var(--accent-blue); margin-bottom: 4px; }
        .result-metric-label { font-size: 0.75rem; color: var(--text-muted); }
        .ai-thinking { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: var(--accent-blue); margin-top: 8px; }
        .thinking-dots span { animation: fadeIn 0.5s ease infinite; }
        .thinking-dots span:nth-child(2) { animation-delay: 0.2s; }
        .thinking-dots span:nth-child(3) { animation-delay: 0.4s; }
        @media (max-width: 900px) { .demo-layout { grid-template-columns: 1fr; } }
      `}</style>

      <div className="page-header">
        <h1 className="page-title">🚀 Demo Simulation</h1>
        <p className="page-subtitle">Watch the AI agent run a complete advertising campaign in real-time</p>
      </div>

      <div className="demo-layout">
        {/* Config Panel */}
        <div className="demo-config animate-slide-left">
          <h2>🎛️ Campaign Parameters</h2>
          <div className="form-group">
            <label className="form-label">Product Name</label>
            <input className="input-field" value={form.product_name} onChange={e => setForm({ ...form, product_name: e.target.value })} disabled={running} />
          </div>
          <div className="form-group">
            <label className="form-label">Product Description</label>
            <textarea className="input-field" style={{ minHeight: 80 }} value={form.product_description} onChange={e => setForm({ ...form, product_description: e.target.value })} disabled={running} />
          </div>
          <div className="form-group">
            <label className="form-label">Target Goal</label>
            <input className="input-field" value={form.target_goal} onChange={e => setForm({ ...form, target_goal: e.target.value })} disabled={running} />
          </div>
          <div className="form-group">
            <label className="form-label">Platforms</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
              {['instagram', 'youtube', 'facebook'].map(p => (
                <span key={p} className="badge" style={{ cursor: 'pointer', background: form.platforms.includes(p) ? 'rgba(59,130,246,0.2)' : 'var(--bg-glass)', color: form.platforms.includes(p) ? 'var(--accent-blue)' : 'var(--text-muted)', border: `1px solid ${form.platforms.includes(p) ? 'var(--accent-blue)' : 'var(--border-subtle)'}`, padding: '6px 14px', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 600 }}>
                  {{ instagram: '📸', youtube: '▶️', facebook: '📘' }[p]} {p}
                </span>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Ads Per Day: <strong>{form.ads_per_day}</strong></label>
            <input type="range" min="1" max="5" value={form.ads_per_day} onChange={e => setForm({ ...form, ads_per_day: +e.target.value })} disabled={running} style={{ width: '100%', accentColor: 'var(--accent-blue)' }} />
          </div>

          <button className="demo-run-btn" onClick={running ? undefined : (completed.length > 0 ? reset : runSimulation)} disabled={false}>
            {running ? (
              <><span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⚙️</span> AI Running...</>
            ) : completed.length === DEMO_STEPS.length ? (
              <>🔄 Run Again</>
            ) : (
              <>🚀 Run AI Campaign Simulation</>
            )}
          </button>
        </div>

        {/* Pipeline Visualization */}
        <div className="demo-pipeline animate-slide-right">
          <div className="pipeline-title">
            🤖 AI Agent Pipeline
            {running && <span className="badge badge-blue" style={{ animation: 'pulse-glow 1s ease infinite' }}>Live</span>}
            {!running && completed.length === DEMO_STEPS.length && <span className="badge badge-green">Completed</span>}
          </div>

          <div>
            {/* Overall progress */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Overall Progress</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-blue)' }}>{Math.round((completed.length / DEMO_STEPS.length) * 100)}%</span>
              </div>
              <div className="progress-bar-wrap">
                <div className="progress-bar-fill" style={{ width: `${(completed.length / DEMO_STEPS.length) * 100}%` }} />
              </div>
            </div>

            <div className="pipeline-steps">
              {DEMO_STEPS.map((s, i) => {
                const isCompleted = completed.includes(i);
                const isActive = activeStep === i;
                return (
                  <div key={i} className={`pipeline-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}>
                    <div className="step-icon-wrapper" style={isCompleted ? { background: s.color, borderColor: s.color } : isActive ? { borderColor: s.color } : {}}>
                      {isCompleted ? '✓' : s.icon}
                    </div>
                    <div className="step-body">
                      <div className="step-title">
                        <span style={{ color: isCompleted ? s.color : isActive ? s.color : 'var(--text-primary)' }}>{s.title}</span>
                        {isCompleted && <span className="step-badge" style={{ background: `${s.color}20`, color: s.color }}>Done</span>}
                        {isActive && <span className="step-badge" style={{ background: 'rgba(59,130,246,0.15)', color: 'var(--accent-blue)' }}>Processing</span>}
                      </div>
                      <div className="step-desc">{s.desc}</div>
                      {isActive && (
                        <div className="ai-thinking">
                          <span>🤖</span> AI processing
                          <div className="thinking-dots">
                            <span>.</span><span>.</span><span>.</span>
                          </div>
                        </div>
                      )}
                      {isActive && (
                        <div className="progress-bar-wrap" style={{ marginTop: 10 }}>
                          <div className="progress-bar-fill" style={{ width: '70%', background: `linear-gradient(90deg, ${s.color}, ${s.color}aa)`, animation: 'shimmer 1.5s ease infinite', backgroundSize: '200%' }} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Result */}
          {result && !running && (
            <div className="result-card">
              <h3>🎉 Campaign Successfully Created!</h3>
              <p className="result-summary">{result.summary}</p>
              <div className="result-metrics">
                <div className="result-metric">
                  <div className="result-metric-value">3</div>
                  <div className="result-metric-label">Ads Generated</div>
                </div>
                <div className="result-metric">
                  <div className="result-metric-value">35K</div>
                  <div className="result-metric-label">Est. Reach</div>
                </div>
                <div className="result-metric">
                  <div className="result-metric-value">87%</div>
                  <div className="result-metric-label">Confidence</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
