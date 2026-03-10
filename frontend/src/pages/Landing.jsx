import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

const features = [
  { icon: '🎨', title: 'AI-Assisted Ad Editor', desc: 'Upload templates, get AI-generated designs. Drag & drop editor with smart suggestions for headlines, captions, and color palettes.', badge: 'Manual Mode', color: '#3b82f6' },
  { icon: '📅', title: 'Smart Auto Upload & Scheduling', desc: 'Select platforms, pick your time, and the system automatically publishes. Supports Instagram, YouTube, and Facebook.', badge: 'Both Modes', color: '#8b5cf6' },
  { icon: '🎙️', title: 'AI Voice Narration', desc: 'Automatically generate marketing narrations from poster text. Choose voice type and tone for your advertisements.', badge: 'AI Powered', color: '#ec4899' },
  { icon: '🎬', title: 'Poster to Video Generator', desc: 'Convert static posters into animated video ads with scene sequences, transitions, and optional voice narration.', badge: 'AI Powered', color: '#06b6d4' },
  { icon: '🎯', title: 'AI Audience Targeting', desc: 'AI analyzes your product to determine ideal audience — age, interests, occupation, and engagement patterns.', badge: 'Automatic Mode', color: '#10b981' },
  { icon: '📱', title: 'Multi-Platform Adapter', desc: 'One ad, every platform. AI automatically converts your creative into the perfect format for each channel.', badge: 'AI Powered', color: '#f59e0b' },
  { icon: '🧠', title: 'Performance Learning Agent', desc: 'AI tracks views, clicks, and engagement, then learns patterns to automatically improve future campaigns.', badge: 'Automatic Mode', color: '#ef4444' },
  { icon: '⚡', title: 'Autonomous Campaign Engine', desc: 'Set your product info and goals — the AI handles everything from creation to publishing to optimization.', badge: 'Full Auto', color: '#14b8a6' },
];

const stats = [
  { value: '10x', label: 'Faster Ad Creation' },
  { value: '35%', label: 'Better Engagement' },
  { value: '3', label: 'Platforms Supported' },
  { value: '24/7', label: 'Autonomous Operation' },
];

function AnimatedNumber({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true);
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const num = parseInt(target);
    if (isNaN(num)) { setCount(target); return; }
    let start = 0;
    const step = Math.ceil(num / 30);
    const timer = setInterval(() => {
      start += step;
      if (start >= num) { setCount(num); clearInterval(timer); }
      else setCount(start);
    }, 40);
    return () => clearInterval(timer);
  }, [visible, target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

export default function Landing() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="landing-page">
      <style>{`
        .landing-page {
          min-height: 100vh;
          overflow-x: hidden;
        }

        /* NAVBAR */
        .landing-nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          padding: 16px 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(10, 14, 26, 0.85);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border-subtle);
          transition: all 0.3s ease;
        }
        .landing-nav-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-display);
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--text-primary);
          text-decoration: none;
        }
        .landing-nav-brand-icon {
          width: 36px;
          height: 36px;
          background: var(--gradient-primary);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
        }
        .landing-nav-links {
          display: flex;
          gap: 32px;
          align-items: center;
        }
        .landing-nav-links a {
          color: var(--text-secondary);
          font-size: 0.9rem;
          font-weight: 500;
          transition: color 0.2s;
        }
        .landing-nav-links a:hover { color: var(--text-primary); }

        /* HERO */
        .hero {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 120px 24px 80px;
          position: relative;
          overflow: hidden;
        }
        .hero::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(ellipse at 30% 50%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
                      radial-gradient(ellipse at 70% 50%, rgba(139, 92, 246, 0.08) 0%, transparent 50%);
          animation: gradient-shift 8s ease infinite;
          background-size: 200% 200%;
        }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 20px;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.2);
          border-radius: 100px;
          font-size: 0.85rem;
          color: var(--accent-blue);
          font-weight: 500;
          margin-bottom: 24px;
          animation: fadeInUp 0.6s ease forwards;
        }
        .hero h1 {
          font-family: var(--font-display);
          font-size: clamp(2.5rem, 6vw, 4.5rem);
          font-weight: 800;
          line-height: 1.1;
          margin-bottom: 24px;
          animation: fadeInUp 0.6s ease 0.1s both;
        }
        .hero-subtitle {
          font-size: clamp(1rem, 2vw, 1.3rem);
          color: var(--text-secondary);
          max-width: 680px;
          line-height: 1.7;
          margin-bottom: 20px;
          animation: fadeInUp 0.6s ease 0.2s both;
        }
        .hero-description {
          font-size: 0.95rem;
          color: var(--text-muted);
          max-width: 600px;
          line-height: 1.7;
          margin-bottom: 40px;
          animation: fadeInUp 0.6s ease 0.3s both;
        }
        .hero-buttons {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          justify-content: center;
          animation: fadeInUp 0.6s ease 0.4s both;
        }
        .hero-glow {
          position: absolute;
          width: 400px;
          height: 400px;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.15;
          pointer-events: none;
        }
        .hero-glow-1 { background: var(--accent-blue); top: 20%; left: 10%; }
        .hero-glow-2 { background: var(--accent-purple); bottom: 20%; right: 10%; }

        /* STATS */
        .stats-section {
          padding: 60px 24px;
          background: var(--bg-secondary);
          border-top: 1px solid var(--border-subtle);
          border-bottom: 1px solid var(--border-subtle);
        }
        .stats-grid {
          max-width: 900px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 32px;
          text-align: center;
        }
        .stat-item h3 {
          font-family: var(--font-display);
          font-size: 2.5rem;
          font-weight: 800;
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .stat-item p {
          margin-top: 4px;
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        /* FEATURES */
        .features-section {
          padding: 100px 24px;
        }
        .features-section h2 {
          text-align: center;
          font-size: 2.2rem;
          margin-bottom: 16px;
        }
        .features-section .section-subtitle {
          text-align: center;
          color: var(--text-secondary);
          max-width: 600px;
          margin: 0 auto 60px;
          font-size: 1.05rem;
        }
        .features-grid {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 24px;
        }
        .feature-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--border-radius);
          padding: 32px 28px;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .feature-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        .feature-card:hover {
          border-color: var(--border-accent);
          transform: translateY(-4px);
          box-shadow: var(--shadow-glow-blue);
        }
        .feature-card:hover::before {
          opacity: 1;
        }
        .feature-icon {
          font-size: 2rem;
          margin-bottom: 16px;
          display: inline-block;
        }
        .feature-badge {
          display: inline-block;
          padding: 3px 10px;
          border-radius: 100px;
          font-size: 0.7rem;
          font-weight: 600;
          margin-bottom: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .feature-card h3 {
          font-size: 1.15rem;
          margin-bottom: 10px;
          font-weight: 600;
        }
        .feature-card p {
          color: var(--text-secondary);
          font-size: 0.9rem;
          line-height: 1.6;
        }

        /* MODES COMPARISON */
        .modes-section {
          padding: 100px 24px;
          background: var(--bg-secondary);
        }
        .modes-section h2 {
          text-align: center;
          font-size: 2.2rem;
          margin-bottom: 60px;
        }
        .modes-grid {
          max-width: 900px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
        }
        .mode-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--border-radius-lg);
          padding: 40px 32px;
          text-align: center;
          transition: all 0.3s ease;
        }
        .mode-card:hover {
          border-color: var(--border-accent);
          transform: translateY(-4px);
        }
        .mode-icon {
          font-size: 3rem;
          margin-bottom: 20px;
          display: block;
        }
        .mode-card h3 {
          font-size: 1.3rem;
          margin-bottom: 12px;
        }
        .mode-card p {
          color: var(--text-secondary);
          font-size: 0.9rem;
          line-height: 1.6;
          margin-bottom: 24px;
        }
        .mode-features {
          text-align: left;
          list-style: none;
          padding: 0;
          margin: 0 0 28px;
        }
        .mode-features li {
          padding: 8px 0;
          color: var(--text-secondary);
          font-size: 0.875rem;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .mode-features li::before {
          content: '✓';
          color: var(--accent-green);
          font-weight: 700;
        }

        /* CTA */
        .cta-section {
          padding: 100px 24px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .cta-section::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.06) 0%, transparent 70%);
          pointer-events: none;
        }
        .cta-section h2 {
          font-size: 2.2rem;
          margin-bottom: 16px;
        }
        .cta-section p {
          color: var(--text-secondary);
          max-width: 500px;
          margin: 0 auto 32px;
          font-size: 1.05rem;
        }

        /* FOOTER */
        .landing-footer {
          padding: 32px 40px;
          border-top: 1px solid var(--border-subtle);
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: var(--text-muted);
          font-size: 0.85rem;
        }

        @media (max-width: 768px) {
          .landing-nav { padding: 12px 20px; }
          .landing-nav-links { display: none; }
          .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 20px; }
          .modes-grid { grid-template-columns: 1fr; }
          .hero { padding: 100px 16px 60px; }
          .hero-buttons { flex-direction: column; align-items: center; }
          .landing-footer { flex-direction: column; gap: 8px; }
        }
      `}</style>

      {/* Navigation */}
      <nav className="landing-nav" style={{ background: scrollY > 50 ? 'rgba(10, 14, 26, 0.95)' : 'rgba(10, 14, 26, 0.85)' }}>
        <Link to="/" className="landing-nav-brand">
          <div className="landing-nav-brand-icon">⚡</div>
          Agentic Ads
        </Link>
        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#modes">Modes</a>
          <Link to="/about">How It Works</Link>
          <Link to="/dashboard" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>
            Launch Dashboard
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-glow hero-glow-1" />
        <div className="hero-glow hero-glow-2" />
        <div className="hero-badge">⚡ AI-Powered Advertising Platform</div>
        <h1>
          <span className="gradient-text">Agentic Ads</span><br />
          Platform
        </h1>
        <p className="hero-subtitle">
          Autonomous AI System for Creating, Optimizing, and Managing Advertisements
        </p>
        <p className="hero-description">
          This platform uses intelligent AI agents to create advertisements, target audiences,
          optimize campaign performance, and automatically publish ads across multiple platforms.
        </p>
        <div className="hero-buttons">
          <Link to="/manual" className="btn btn-primary btn-lg">
            🎨 Start Manual Creation
          </Link>
          <Link to="/automatic" className="btn btn-accent btn-lg">
            🤖 Start Automatic AI Campaign
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="stats-grid">
          {stats.map((stat, i) => (
            <div className="stat-item" key={i}>
              <h3><AnimatedNumber target={stat.value} /></h3>
              <p>{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <h2 className="gradient-text">Powerful Features</h2>
        <p className="section-subtitle">
          Everything you need to create, manage, and optimize advertising campaigns powered by AI.
        </p>
        <div className="features-grid">
          {features.map((f, i) => (
            <div className="feature-card" key={i} style={{ animationDelay: `${i * 0.08}s`, '--card-color': f.color }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: f.color, opacity: 0.7 }} />
              <span className="feature-icon">{f.icon}</span>
              <span className="feature-badge" style={{ background: `${f.color}20`, color: f.color }}>{f.badge}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Modes Comparison */}
      <section className="modes-section" id="modes">
        <h2 className="gradient-text">Two Powerful Modes</h2>
        <div className="modes-grid">
          <div className="mode-card">
            <span className="mode-icon">🎨</span>
            <h3>Manual Mode</h3>
            <p>Human-controlled with AI assistance. Design ads yourself while receiving smart suggestions.</p>
            <ul className="mode-features">
              <li>AI-Assisted Ad Editor</li>
              <li>Drag & Drop Design</li>
              <li>Smart Scheduling</li>
              <li>Voice Narration</li>
              <li>Poster to Video</li>
            </ul>
            <Link to="/manual" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Start Manual Mode
            </Link>
          </div>
          <div className="mode-card">
            <span className="mode-icon">🤖</span>
            <h3>Automatic Mode</h3>
            <p>Fully autonomous AI. Just provide your product info and let the AI handle everything.</p>
            <ul className="mode-features">
              <li>AI Ad Generation</li>
              <li>Audience Targeting</li>
              <li>Multi-Platform Adaptation</li>
              <li>Optimal Scheduling</li>
              <li>Performance Learning</li>
            </ul>
            <Link to="/automatic" className="btn btn-accent" style={{ width: '100%', justifyContent: 'center' }}>
              Start Automatic Mode
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <h2 className="gradient-text">Ready to Transform Your Advertising?</h2>
        <p>Experience the future of autonomous AI-powered ad campaigns today.</p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/demo" className="btn btn-primary btn-lg">🚀 Run AI Simulation</Link>
          <Link to="/dashboard" className="btn btn-secondary btn-lg">📊 View Dashboard</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <span>© 2026 Agentic Ads Platform. Built for Hackathon Demo.</span>
        <span>Powered by AI Agents ⚡</span>
      </footer>
    </div>
  );
}
