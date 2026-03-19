import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="landing">
      {/* Nav */}
      <nav className="landing-nav">
        <div className="nav-brand">
          <span className="nav-logo">✦</span>
          CollabDocs
        </div>
        <div className="nav-links">
          <Link href="/auth/signin" className="btn-ghost">Sign In</Link>
          <Link href="/auth/signup" className="btn-primary">Get Started Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">✦ Real-time collaboration, powered by Yjs</div>
        <h1 className="hero-title">
          Create & Collaborate<br />
          <span className="gradient-text">Without Limits</span>
        </h1>
        <p className="hero-subtitle">
          A blazing-fast collaborative document editor. Multiple people, one document,
          zero conflicts — every keystroke syncs instantly.
        </p>
        <div className="hero-cta">
          <Link href="/auth/signup" className="btn-primary btn-large">
            Start Writing Free →
          </Link>
          <Link href="/auth/signin" className="btn-ghost btn-large">
            Sign In
          </Link>
        </div>
        <div className="hero-preview">
          <div className="preview-window">
            <div className="preview-header">
              <span className="dot red" />
              <span className="dot yellow" />
              <span className="dot green" />
              <span className="preview-title">Q4 Strategy.doc</span>
              <div className="preview-avatars">
                <span className="avatar av1">A</span>
                <span className="avatar av2">B</span>
                <span className="avatar av3">C</span>
              </div>
            </div>
            <div className="preview-toolbar">
              <span>B</span><span><em>I</em></span><span><u>U</u></span>
              <span className="sep" />
              <span>H1</span><span>H2</span>
              <span className="sep" />
              <span>≡</span><span>☑</span>
            </div>
            <div className="preview-body">
              <div className="preview-line heading">Q4 2025 Strategic Plan</div>
              <div className="preview-line">Our primary objective this quarter is to...</div>
              <div className="preview-cursor" />
              <div className="preview-line dim">Collaborating with 3 others in real time</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <h2 className="section-title">Everything you need to collaborate</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Real-time Sync</h3>
            <p>Powered by Yjs CRDT — every edit syncs in milliseconds with zero conflicts, even offline.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Secure Sharing</h3>
            <p>Share with viewer or editor links. Fine-grained permissions per document, per user.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">✍️</div>
            <h3>Rich Text Editor</h3>
            <p>Headings, lists, tasks, code blocks, links — everything you'd expect, beautifully rendered.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Cursor Presence</h3>
            <p>See exactly who's editing what, with live cursor tracking and user avatars.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💾</div>
            <h3>Auto-save</h3>
            <p>Your work is automatically persisted every 30 seconds — never lose a word.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🆓</div>
            <h3>100% Free Stack</h3>
            <p>Built with open-source tools on free tiers. No credit card ever required.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <h2>Ready to write together?</h2>
        <p>Join thousands of teams already collaborating on CollabDocs.</p>
        <Link href="/auth/signup" className="btn-primary btn-large">
          Create Free Account →
        </Link>
      </section>

      <footer className="landing-footer">
        <span>CollabDocs — Built with ♥</span>
        <span>Powered by Yjs · Next.js · Tiptap · Supabase</span>
      </footer>
    </main>
  );
}
