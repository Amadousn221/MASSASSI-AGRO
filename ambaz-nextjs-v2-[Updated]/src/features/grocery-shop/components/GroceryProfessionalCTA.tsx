import Link from 'next/link';

export function GroceryProfessionalCTA() {
  return (
    <section className="gpc-section" aria-labelledby="gpc-title">
      <div className="container-main">
        <div className="gpc-panel">
          <p className="gpc-eyebrow">Espace professionnel</p>
          <h2 id="gpc-title">Préparez votre prochain approvisionnement.</h2>
          <p className="gpc-description">Découvrez les produits et le parcours d’achat pensé pour les grossistes, revendeurs et détaillants.</p>
          <div className="gpc-actions">
            <Link href="/grocery/shop" className="gpc-primary">Découvrir le catalogue <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></Link>
            <Link href="/register" className="gpc-secondary">Découvrir le compte pro</Link>
          </div>
          <p className="gpc-note">Les inscriptions publiques et les commandes ne sont pas encore ouvertes.</p>
        </div>
      </div>
      <style>{`
        .gpc-section { padding-bottom: clamp(36px, 5vw, 64px); }
        .gpc-panel { background: #eef4e9; border: 1px solid #dce8d6; border-radius: 14px; padding: clamp(32px, 5vw, 64px) clamp(18px, 4vw, 48px); text-align: center; }
        .gpc-eyebrow { font-size: 12px; letter-spacing: .12em; font-weight: 600; text-transform: uppercase; color: #206b49; margin: 0 0 14px; }
        .gpc-panel h2 { max-width: 760px; margin: 0 auto 14px; color: #17392b; font-size: clamp(28px, 3.5vw, 42px); font-weight: 700; letter-spacing: -.025em; line-height: 1.15; }
        .gpc-description { max-width: 630px; margin: 0 auto 24px; color: #536057; font-size: 16px; line-height: 1.65; }
        .gpc-actions { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px; }
        .gpc-primary, .gpc-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 9px; min-height: 48px; padding: 13px 22px; border: 1px solid #17392b; border-radius: 40px; font-size: 15px; font-weight: 600; line-height: 1.4; text-decoration: none; }
        .gpc-primary { background: #17392b; color: #fff; }
        .gpc-secondary { background: transparent; color: #17392b; }
        .gpc-primary:hover { background: #206b49; border-color: #206b49; }
        .gpc-secondary:hover { background: #fff; }
        .gpc-primary:focus-visible, .gpc-secondary:focus-visible { outline: 2px solid #206b49; outline-offset: 4px; }
        .gpc-note { font-size: 12px; line-height: 1.5; color: #536057; margin: 18px 0 0; }
        @media (max-width: 480px) { .gpc-actions { flex-direction: column; } .gpc-primary, .gpc-secondary { width: 100%; } }
      `}</style>
    </section>
  );
}
