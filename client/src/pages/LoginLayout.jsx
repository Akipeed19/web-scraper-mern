// Editorial split-screen layout for the login page
export default function LoginLayout({ title, subtitle, children, footer }) {
  return (
    <main className="login-layout">
      <section className="auth-aside" aria-hidden="true">
        <div className="auth-art">
          <div className="art-orbit">
            <span className="art-core">W</span>
            <i /><i /><i />
          </div>
          <span className="art-caption">COLLECT · REFINE · DISCOVER</span>
        </div>
        <p className="aside-copy">Thoughtful research, beautifully organized.</p>
        <p className="aside-note">A quiet workspace for exploring the open web.</p>
      </section>
      <section className="auth-main">
        <p className="eyebrow auth-eyebrow">WELCOME BACK</p>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
        <p className="auth-footer">{footer}</p>
      </section>
    </main>
  );
}
