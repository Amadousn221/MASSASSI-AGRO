import Link from 'next/link';

function IconArrowRight() {
  return <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg>;
}

export function GroceryFullBanner() {
  return (
    <section className="gfb-section" aria-labelledby="gfb-title">
      <div className="container-main gfb-wrap">
        <div className="gfb-content">
          <p className="gfb-eyebrow">Commande et livraison</p>
          <h2 className="gfb-title" id="gfb-title">
            <span>Commandez en gros.</span>
            <span>Livrons par secteur.</span>
          </h2>
          <p className="gfb-description">Préparez vos besoins en produits agricoles. Notre objectif : regrouper les commandes et organiser des tournées adaptées aux professionnels de Dakar.</p>
          <Link href="/grocery/about#fonctionnement" className="gfb-btn">Comprendre le fonctionnement <IconArrowRight /></Link>
        </div>
        <div className="gfb-card">
          <h3>Découvrez l’offre de votre secteur</h3>
          <p>Découvrez l’espace professionnel et préparez vos achats. Les zones et créneaux de livraison seront confirmés avant engagement.</p>
          <Link href="/register" className="gfb-card-btn">Découvrir le compte pro <IconArrowRight /></Link>
          <small>Inscriptions non ouvertes pendant la phase de préparation.</small>
        </div>
      </div>
      <style>{`
        .gfb-section { background: #17392b; padding-block: clamp(38px, 5vw, 70px); }
        .gfb-wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: 30px; align-items: center; }
        .gfb-content { color: #fff; min-width: 0; }
        .gfb-eyebrow { font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #d5ed83; margin: 0 0 18px; }
        .gfb-title { color: #fff; font-size: clamp(30px, 4vw, 51px); font-weight: 700; line-height: 1.08; letter-spacing: -.035em; margin: 0 0 22px; }
        .gfb-title span { display: block; }
        .gfb-description { max-width: 530px; font-size: 16px; line-height: 1.7; color: #eef5ee; margin: 0 0 25px; }
        .gfb-btn { display: inline-flex; align-items: center; gap: 8px; color: #d5ed83; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 5px; }
        .gfb-card { background: #faf9f5; padding: clamp(24px, 4vw, 44px); border-radius: 15px; min-width: 0; color: #1f3326; }
        .gfb-card h3 { font-size: clamp(23px, 2.35vw, 31px); font-weight: 700; line-height: 1.2; letter-spacing: -.02em; margin: 0 0 12px; }
        .gfb-card p { font-size: 16px; line-height: 1.65; color: #536057; margin: 0 0 22px; }
        .gfb-card-btn { display: inline-flex; align-items: center; gap: 10px; padding: 15px 21px; min-height: 48px; border-radius: 9px; background: #d5ed83; color: #1e3323; font-size: 15px; font-weight: 700; text-decoration: none; }
        .gfb-card small { display: block; margin-top: 12px; color: #536057; font-size: 12px; line-height: 1.5; }
        .gfb-btn:focus-visible, .gfb-card-btn:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
        @media (hover: hover) { .gfb-card-btn:hover { background: #c8e46f; } }
        @media (min-width: 992px) { .gfb-wrap { grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr); gap: clamp(35px, 5vw, 80px); } }
      `}</style>
    </section>
  );
}
