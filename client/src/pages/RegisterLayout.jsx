export default function RegisterLayout({ title, subtitle, children, footer }) {
  return (
    <main className="register-layout">
      <section className="register-card">
        <header className="register-heading">
          <span className="register-seal" aria-hidden="true">W</span>
          <p className="eyebrow">A MORE ORGANIZED WEB</p>
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
        </header>
        {children}
        <p className="register-note">Your saved pages stay private to your account.</p>
        <p className="auth-footer">{footer}</p>
      </section>
    </main>
  );
}
