'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';

const ACCENT = '#1B8057';
const DARK = '#111111';

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function ArrowDiag() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="7 7 17 7 17 17" />
    </svg>
  );
}

type Customer = { id: string; business_name: string; segment: string };

export function LoginPageContent({ enabled = false }: { enabled?: boolean }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(enabled);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch('/api/account/session', { cache: 'no-store', signal: controller.signal })
      .then(async (res) => { if (res.ok) { const data = await res.json(); setCustomers(data.customers); } })
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setChecking(false); });
    return () => controller.abort();
  }, [enabled]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || busy || checking) return;
    setBusy(true); setMessage('');
    try {
      const res = await fetch('/api/account/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }), cache: 'no-store' });
      if (!res.ok) { setMessage('Connexion impossible. Vérifiez vos identifiants et votre accès professionnel.'); return; }
      const data = await res.json();
      setCustomers(data.customers);
      setEmail('');
    } catch { setMessage('Connexion indisponible.'); }
    finally { setPassword(''); setBusy(false); }
  }

  async function signOut() {
    if (busy) return;
    setBusy(true); setMessage('');
    try {
      const res = await fetch('/api/account/session', { method: 'DELETE', cache: 'no-store' });
      if (!res.ok) { setMessage('Déconnexion impossible. Réessayez.'); return; }
      setCustomers([]);
    } catch { setMessage('Déconnexion impossible. Réessayez.'); }
    finally { setBusy(false); }
  }

  return (
    <>
      <div className="li-hero">
        <h1 className="li-hero-title">Connexion</h1>
      </div>

      <div className="container-main" style={{ paddingTop: '6rem', paddingBottom: '8rem' }}>
        <div className="li-layout">

          {/* ── Left: Login form ── */}
          <section>
            <h2 className="li-heading">Connexion</h2>
            {customers.length > 0 ? (
              <div className="li-form">
                <p className="li-new-text" role="status">Vous êtes connecté à votre espace professionnel.</p>
                {customers.map(customer => <p key={customer.id} className="li-new-text">{customer.business_name}</p>)}
                <button type="button" className="li-submit" disabled={busy} onClick={signOut}>Se déconnecter</button>
              </div>
            ) : <form className="li-form" onSubmit={signIn}>
              <input
                type="email"
                placeholder="Adresse e-mail *"
                aria-label="Adresse e-mail"
                autoComplete="username"
                disabled={!enabled || busy || checking}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="au-input"
              />
              <div className="au-pw-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Mot de passe *"
                  aria-label="Mot de passe"
                  autoComplete="current-password"
                  disabled={!enabled || busy || checking}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="au-input au-pw-input"
                />
                <button
                  type="button"
                  className="au-eye-btn"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Afficher ou masquer le mot de passe"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>

              <div>
                <Link href="/reset-password" className="li-forgot">
                  Mot de passe oublié ?
                </Link>
              </div>

              <div>
                <button type="submit" className="li-submit" disabled={!enabled || busy || checking}>{!enabled ? "Connexion indisponible" : checking ? "Vérification…" : busy ? "Connexion…" : "Se connecter"}</button>
              </div>
            </form>}
            {message && <p className="li-new-text" role="alert">{message}</p>}
          </section>

          {/* ── Right: New user ── */}
          <section>
            <h2 className="li-heading">Nouveau professionnel</h2>
            <p className="li-new-text">
              Les comptes professionnels sont ouverts sur invitation uniquement. L’inscription publique reste indisponible.
            </p>
            <Link href="/register" className="li-register-link">
              Inscription <ArrowDiag />
            </Link>
          </section>

        </div>
      </div>

      <style>{liStyles}</style>
    </>
  );
}

const liStyles = `
  /* ── Hero ── */
  .li-hero {
    background: #f3f7f2;
    padding: 5.5rem 0;
    text-align: center;
  }
  .li-hero-title {
    font-size: 4rem;
    font-weight: 400;
    color: var(--color-heading);
    letter-spacing: 0.01em;
  }

  /* ── Two-column layout ── */
  .li-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8rem;
    align-items: start;
  }
  .li-heading {
    font-size: 2.4rem;
    font-weight: 700;
    color: var(--color-heading);
    margin-bottom: 2rem;
  }

  /* ── Form ── */
  .li-form {
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
    max-width: 42rem;
  }
  .au-input {
    width: 100%;
    height: 4.8rem;
    border: 1px solid #d5d5d5;
    border-radius: 0.3rem;
    padding: 0 1.4rem;
    font-size: 1.4rem;
    color: var(--color-heading);
    background: #fff;
    outline: none;
    font-family: inherit;
    transition: border-color 0.2s;
  }
  .au-input:focus { border-color: #888; }
  .au-input::placeholder { color: #bbb; }
  .au-pw-wrap { position: relative; }
  .au-pw-input { padding-right: 4.8rem; }
  .au-eye-btn {
    position: absolute;
    right: 1.2rem;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    color: #aaa;
    display: flex;
    align-items: center;
    padding: 0.4rem;
    line-height: 1;
    transition: color 0.15s;
  }
  .au-eye-btn:hover { color: #555; }

  /* ── Forgot / submit ── */
  .li-forgot {
    font-size: 1.35rem;
    color: var(--color-heading);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .li-forgot:hover { color: ${ACCENT}; }
  .li-submit {
    height: 5rem;
    min-width: 16rem;
    background: ${DARK};
    color: #fff;
    font-size: 1.5rem;
    font-weight: 600;
    border: none;
    border-radius: 0.4rem;
    cursor: pointer;
    font-family: inherit;
    padding: 0 3.2rem;
    letter-spacing: 0.02em;
    transition: background 0.2s;
  }
  .li-submit:hover { background: #333; }

  /* ── Right column ── */
  .li-new-text {
    font-size: 1.35rem;
    color: #555;
    line-height: 1.65;
    margin-bottom: 1.6rem;
  }
  .li-register-link {
    font-size: 1.4rem;
    font-weight: 700;
    color: var(--color-heading);
    text-decoration: underline;
    text-underline-offset: 3px;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
  .li-register-link:hover { color: ${ACCENT}; }

  @media (max-width: 749px) {
    .li-layout { grid-template-columns: 1fr; gap: 4rem; }
    .li-hero-title { font-size: 3rem; }
  }
`;
