export default function About() {
  const steps = [
    { num: '01', icon: '📋', title: 'You Provide Input', desc: 'Enter your product name, description, target goal, and select advertising platforms. In Automatic Mode, that\'s all you need!' },
    { num: '02', icon: '🤖', title: 'AI Analyzes Product', desc: 'The AI Audience Targeting Agent analyzes your product information to identify the ideal target demographic, interests, and engagement behavior.' },
    { num: '03', icon: '🎨', title: 'Ad Content Generated', desc: 'The Ad Generator creates compelling headlines, marketing captions, color palettes, and call-to-action options optimized for your audience.' },
    { num: '04', icon: '📱', title: 'Platform Adaptation', desc: 'The Multi-Platform Adapter automatically converts your ad into the right format for each channel: square for Instagram, landscape for YouTube, banner for Facebook.' },
    { num: '05', icon: '📅', title: 'Optimal Scheduling', desc: 'The AI determines the best posting times based on historical engagement patterns and audience behavior, then schedules publications automatically.' },
    { num: '06', icon: '🧠', title: 'Continuous Learning', desc: 'The Performance Learning Agent tracks views, clicks, and conversions, then analyzes patterns to automatically improve future campaign performance.' },
  ];

  const techStack = [
    { category: 'Frontend', items: [{ name: 'React.js', desc: 'Component-based UI' }, { name: 'Vite', desc: 'Build tooling' }, { name: 'React Router', desc: 'Navigation' }, { name: 'Vanilla CSS', desc: 'Glassmorphism design' }] },
    { category: 'Backend', items: [{ name: 'Node.js', desc: 'Runtime environment' }, { name: 'Express.js', desc: 'REST API server' }, { name: 'Modular Architecture', desc: 'Controllers, routes, services' }] },
    { category: 'Database', items: [{ name: 'MySQL', desc: 'Primary database' }, { name: 'mysql2', desc: 'Node.js connector' }, { name: 'Connection Pooling', desc: 'Performance optimization' }] },
    { category: 'AI Layer', items: [{ name: 'Audience Targeting', desc: 'NLP-based analysis' }, { name: 'Ad Generator', desc: 'Content creation engine' }, { name: 'Platform Adapter', desc: 'Format conversion' }, { name: 'Performance Learner', desc: 'Data-driven optimization' }] },
  ];

  const modes = [
    {
      icon: '🎨', title: 'Manual Mode', color: '#3b82f6',
      desc: 'You remain in control while AI assists with suggestions and automation.',
      features: [
        { icon: '✏️', label: 'AI-Assisted Ad Editor', desc: 'Drag & drop canvas with AI content suggestions' },
        { icon: '📅', label: 'Smart Scheduling', desc: 'Pick exact platform and publish time' },
        { icon: '🎙️', label: 'Voice Narration', desc: 'AI generates marketing voiceovers' },
        { icon: '🎬', label: 'Poster to Video', desc: 'Animated video from static poster' },
      ],
    },
    {
      icon: '🤖', title: 'Automatic Mode', color: '#8b5cf6',
      desc: 'Fully autonomous — just enter product info and the AI does everything.',
      features: [
        { icon: '🎯', label: 'Audience Targeting', desc: 'AI predicts ideal demographic profile' },
        { icon: '⚡', label: 'Ad Generation', desc: 'Automatic headline, caption, palette creation' },
        { icon: '📱', label: 'Platform Adaptation', desc: 'Auto-format for each social channel' },
        { icon: '📈', label: 'Performance Learning', desc: 'Continuous self-improvement loop' },
      ],
    },
  ];

  return (
    <div className="page-content">
      <style>{`
        .about-hero { text-align: center; margin-bottom: 60px; }
        .about-hero h1 { font-size: 2.2rem; margin-bottom: 12px; }
        .about-hero p { color: var(--text-secondary); max-width: 640px; margin: 0 auto; font-size: 1.05rem; line-height: 1.7; }
        .how-it-works { margin-bottom: 60px; }
        .how-it-works h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: 8px; }
        .how-it-works .section-desc { color: var(--text-secondary); margin-bottom: 36px; }
        .steps-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; }
        .step-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 28px; display: flex; gap: 20px; transition: all 0.25s ease; }
        .step-card:hover { border-color: var(--border-accent); transform: translateY(-2px); box-shadow: var(--shadow-glow-blue); }
        .step-number { font-family: var(--font-display); font-size: 2rem; font-weight: 800; line-height: 1; min-width: 48px; }
        .step-icon { font-size: 1.5rem; margin-bottom: 8px; display: block; }
        .step-card h3 { font-size: 1rem; font-weight: 600; margin-bottom: 8px; }
        .step-card p { font-size: 0.875rem; color: var(--text-secondary); line-height: 1.6; }
        .modes-comparison { margin-bottom: 60px; }
        .modes-comparison h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: 8px; }
        .modes-comparison .section-desc { color: var(--text-secondary); margin-bottom: 36px; }
        .modes-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .mode-card-about { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-lg); padding: 32px; }
        .mode-card-about h3 { font-size: 1.2rem; margin-bottom: 8px; display: flex; align-items: center; gap: 10px; }
        .mode-card-about .mode-desc { color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 24px; line-height: 1.6; }
        .mode-feature-list { display: flex; flex-direction: column; gap: 14px; }
        .mode-feature-item { display: flex; gap: 14px; align-items: flex-start; }
        .mode-feature-icon { font-size: 1.1rem; width: 28px; text-align: center; flex-shrink: 0; }
        .mode-feature-info h4 { font-size: 0.9rem; font-weight: 600; margin-bottom: 2px; }
        .mode-feature-info p { font-size: 0.8rem; color: var(--text-secondary); }
        .tech-section { margin-bottom: 60px; }
        .tech-section h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: 8px; }
        .tech-section .section-desc { color: var(--text-secondary); margin-bottom: 36px; }
        .tech-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
        .tech-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 24px; }
        .tech-category { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: var(--accent-blue); margin-bottom: 16px; }
        .tech-items { display: flex; flex-direction: column; gap: 10px; }
        .tech-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border-subtle); }
        .tech-item:last-child { border-bottom: none; }
        .tech-item-name { font-size: 0.9rem; font-weight: 500; }
        .tech-item-desc { font-size: 0.775rem; color: var(--text-muted); }
        .arch-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-lg); padding: 40px; text-align: center; }
        .arch-card h2 { font-size: 1.5rem; margin-bottom: 32px; }
        .arch-flow { display: flex; align-items: center; justify-content: center; gap: 20px; flex-wrap: wrap; }
        .arch-layer { padding: 20px 28px; border-radius: var(--border-radius); font-weight: 600; font-size: 0.95rem; min-width: 160px; }
        .arch-arrow { font-size: 1.5rem; color: var(--text-muted); }
        @media (max-width: 768px) { .modes-grid { grid-template-columns: 1fr; } .arch-flow { flex-direction: column; } .arch-arrow { transform: rotate(90deg); } }
      `}</style>

      <div className="about-hero animate-fade-in-up">
        <h1 className="gradient-text">How Agentic Ads Works</h1>
        <p>
          A complete AI-driven advertising platform that autonomously creates, optimizes, and publishes advertisements across multiple platforms using intelligent agent workflows.
        </p>
      </div>

      {/* How It Works */}
      <div className="how-it-works">
        <h2 className="gradient-text">The 6-Step AI Workflow</h2>
        <p className="section-desc">From product info to published campaign — the AI handles every step.</p>
        <div className="steps-grid">
          {steps.map((s, i) => (
            <div className="step-card animate-fade-in-up" key={i} style={{ animationDelay: `${i * 0.08}s` }}>
              <span className="step-number gradient-text">{s.num}</span>
              <div>
                <span className="step-icon">{s.icon}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modes Comparison */}
      <div className="modes-comparison">
        <h2 className="gradient-text">Two Operating Modes</h2>
        <p className="section-desc">Choose the level of AI autonomy that suits your workflow.</p>
        <div className="modes-grid">
          {modes.map((m, i) => (
            <div className="mode-card-about animate-fade-in-up" key={i} style={{ borderColor: `${m.color}30`, animationDelay: `${i * 0.15}s` }}>
              <h3 style={{ color: m.color }}>
                <span>{m.icon}</span> {m.title}
              </h3>
              <p className="mode-desc">{m.desc}</p>
              <div className="mode-feature-list">
                {m.features.map((f, j) => (
                  <div className="mode-feature-item" key={j}>
                    <span className="mode-feature-icon">{f.icon}</span>
                    <div className="mode-feature-info">
                      <h4>{f.label}</h4>
                      <p>{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tech Stack */}
      <div className="tech-section">
        <h2 className="gradient-text">Technology Stack</h2>
        <p className="section-desc">Built with production-ready technologies for scalability and performance.</p>
        <div className="tech-grid">
          {techStack.map((t, i) => (
            <div className="tech-card animate-fade-in-up" key={i} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="tech-category">{t.category}</div>
              <div className="tech-items">
                {t.items.map((item, j) => (
                  <div className="tech-item" key={j}>
                    <span className="tech-item-name">{item.name}</span>
                    <span className="tech-item-desc">{item.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Architecture */}
      <div className="arch-card animate-fade-in-up delay-400">
        <h2 className="gradient-text">System Architecture</h2>
        <div className="arch-flow">
          <div className="arch-layer" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', color: '#3b82f6' }}>
            ⚛️ React Frontend
          </div>
          <div className="arch-arrow">→</div>
          <div className="arch-layer" style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)', color: '#8b5cf6' }}>
            🚀 Express API
          </div>
          <div className="arch-arrow">→</div>
          <div className="arch-layer" style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.3)', color: '#06b6d4' }}>
            🧠 AI Services
          </div>
          <div className="arch-arrow">→</div>
          <div className="arch-layer" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981' }}>
            🗄️ MySQL Database
          </div>
        </div>
      </div>
    </div>
  );
}
