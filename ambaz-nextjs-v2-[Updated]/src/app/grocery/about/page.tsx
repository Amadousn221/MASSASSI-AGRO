import Image from 'next/image';
import Link from 'next/link';


export const metadata = {
  title: 'À propos et fonctionnement',
  description: 'MASSASSI-AGRO, projet de distribution agricole B2B à Dakar : grands acheteurs, grossistes et détaillants.',
  robots: { index: false, follow: false },
};

export default function GroceryAboutPage() {
  return (
    <>
      {/* ══════════════════════════════════
          1. PAGE HEADER
         ══════════════════════════════════ */}
      <div className="gr-ab-page-header">
        <div className="container-main">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', marginBottom: '16px' }}>
            <Link href="/home/grocery-shop" style={{ color: '#777', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Accueil</Link>
            <span style={{ color: '#bbb' }}>/</span>
            <span style={{ color: '#222' }}>À propos</span>
          </div>
          <h1 className="gr-ab-h1">À propos</h1>
        </div>
      </div>

      {/* ══════════════════════════════════
          2. HERO — Image with Text
         ══════════════════════════════════ */}
      <div className="container-main gr-ab-hero-section">
        <div className="gr-ab-hero-grid">
          {/* Left — Image with rotating badge */}
          <div style={{ position: 'relative' }}>
            <div className="gr-ab-hero-img">
              <Image src="/grocery-shop/img-with-text/img-with-text1.webp" alt="Illustration de la distribution agricole" fill style={{ objectFit: 'cover', objectPosition: 'center' }} sizes="50vw" />
            </div>
            <div className="gr-ab-hero-badge">
              <svg viewBox="0 0 100 100" width="140" height="140" style={{ animation: 'aboutRotateText 10s linear infinite' }}>
                <defs>
                  <path id="grAboutCirclePath" d="M 50,50 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" />
                </defs>
                <text fontSize="9" fontWeight="600" fill="#222" letterSpacing="5.5">
                  <textPath href="#grAboutCirclePath">MASSASSI AGRO B2B · </textPath>
                </text>
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: '#222' }}>
                <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15.775 26.0125C15.35 26.1625 14.65 26.1625 14.225 26.0125C10.6 24.775 2.5 19.6125 2.5 10.8625C2.5 7 5.6125 3.875 9.45 3.875C11.725 3.875 13.7375 4.975 15 6.675C16.2625 4.975 18.2875 3.875 20.55 3.875C24.3875 3.875 27.5 7 27.5 10.8625C27.5 19.6125 19.4 24.775 15.775 26.0125Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Right — Text content */}
          <div className="gr-ab-hero-text">
            <h2 className="gr-ab-hero-h2">Un approvisionnement pensé pour les professionnels</h2>
            <p style={{ fontSize: '17px', color: '#666', lineHeight: 1.8, marginBottom: '32px' }}>
              MASSASSI-AGRO développe une solution de distribution de produits agricoles pour les professionnels à Dakar. Notre objectif : centraliser les besoins, organiser les achats auprès des fournisseurs et préparer des livraisons adaptées aux activités des commerçants. Le service est en préparation ; les conditions commerciales seront confirmées avant toute commande.
            </p>
            <Link href="/grocery/shop" className="gr-ab-hero-cta">
              Découvrir le catalogue
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13.1717 12.0007L8.22192 7.05093L9.63614 5.63672L16.0001 12.0007L9.63614 18.3646L8.22192 16.9504L13.1717 12.0007Z" /></svg>
            </Link>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════
          3. MULTICOLUMN — 3 Feature Cards
         ══════════════════════════════════ */}
      <div id="offres" className="container-main gr-ab-multi-section">
        <h2 className="gr-ab-multi-h2">Une offre pour chaque professionnel</h2>
        <div className="gr-ab-multi-grid">
          {[
            { img: '/grocery-shop/multicolumn/multicolumn1.webp', title: 'Grands acheteurs', desc: 'Préparer les besoins en volumes importants et convenir des quantités, du conditionnement et du calendrier selon les disponibilités.' },
            { img: '/grocery-shop/multicolumn/multicolumn2.webp', title: 'Grossistes', desc: 'Organiser le réapprovisionnement de votre activité et confirmer les conditions de chaque demande avant engagement.' },
            { img: '/grocery-shop/multicolumn/multicolumn3.webp', title: 'Revendeurs et détaillants', desc: 'Regrouper les besoins de plusieurs commerçants par secteur pour préparer une tournée de livraison commune.' },
          ].map((card) => (
            <div key={card.title} style={{ textAlign: 'center' }}>
              <div style={{ position: 'relative', width: '100%', aspectRatio: '1 / 1', overflow: 'hidden', marginBottom: '20px', backgroundColor: '#f5f5f5' }}>
                <Image src={card.img} alt={card.title} fill style={{ objectFit: 'cover' }} sizes="(min-width: 992px) 33vw, (min-width: 750px) 50vw, 100vw" />
              </div>
              <h3 style={{ fontSize: '24px', fontWeight: 600, color: '#222', marginBottom: '10px' }}>{card.title}</h3>
              <p style={{ fontSize: '16px', color: '#777', lineHeight: 1.7, maxWidth: '340px', margin: '0 auto' }}>{card.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Existing Ambaz text-and-media section, adapted to the proposed process. */}
      <div id="fonctionnement" className="gr-ab-vb-outer">
        <div className="gr-ab-vb-grid">
          <div className="gr-ab-vb-content">
            <div>
              <h2 className="gr-ab-vb-h2">Comment fonctionneront les commandes groupées ?</h2>
              <p style={{ fontSize: '17px', color: '#777', lineHeight: 1.7, marginBottom: '34px' }}>
                Le principe : rapprocher les demandes des commerçants d’une même zone pour organiser l’approvisionnement et la livraison. Les zones, jours et conditions du pilote restent à confirmer.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {[
                  { title: '1. Exprimer les besoins', desc: 'Consulter les familles de produits et préparer les quantités souhaitées.' },
                  { title: '2. Confirmer les conditions', desc: 'Vérifier les disponibilités, les tarifs, les conditionnements et le créneau avant engagement.' },
                  { title: '3. Regrouper et livrer', desc: 'Préparer une tournée commune par zone, tout en conservant une référence distincte pour chaque commande.' },
                ].map(item => (
                  <div key={item.title} style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1.5px solid #222', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
                    </div>
                    <div>
                      <p style={{ fontSize: '18px', fontWeight: 600, color: '#222', marginBottom: '4px' }}>{item.title}</p>
                      <p style={{ fontSize: '15px', color: '#777', lineHeight: 1.6 }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="gr-ab-vb-video">
            <Image src="/grocery-shop/video-with-banner/video-with-banner1.webp" alt="Illustration du parcours d’approvisionnement" fill style={{ objectFit: 'cover' }} sizes="50vw" />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes aboutRotateText {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* ── Page Header ── */
        .gr-ab-page-header { background-color: #f0f7f2; padding: 50px 0 60px; text-align: center; }
        .gr-ab-h1 { font-size: 40px; font-weight: 600; color: #222; }

        /* ── Hero ── */
        .gr-ab-hero-section { padding-block: 80px; }
        .gr-ab-hero-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; align-items: center; }
        .gr-ab-hero-img { position: relative; width: 100%; height: 510px; overflow: hidden; background: #f0f7f2; }
        .gr-ab-hero-badge { position: absolute; top: -30px; right: -30px; width: 140px; height: 140px; display: flex; align-items: center; justify-content: center; }
        .gr-ab-hero-text { padding-left: 70px; }
        .gr-ab-hero-h2 { font-size: 4rem; font-weight: 700; color: #222; line-height: 1.2; margin-bottom: 24px; }
        .gr-ab-hero-cta {
          display: inline-flex; align-items: center; gap: 8px;
          background-color: #222; color: #fff; font-size: 15px; font-weight: 500;
          padding: 16px 32px; border-radius: 40px; text-decoration: none;
          transition: background-color 250ms ease;
        }
        .gr-ab-hero-cta:hover { background-color: #1B8057; }

        /* ── Multicolumn ── */
        .gr-ab-multi-section { padding-block: 0 80px; }
        .gr-ab-multi-h2 { font-size: 40px; font-weight: 600; color: #222; text-align: center; margin-bottom: 50px; }
        .gr-ab-multi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; }

        /* ── Video Banner ── */
        .gr-ab-vb-outer { background: rgb(247, 248, 252); margin: 80px 0; scroll-margin-top: 160px; }
        .gr-ab-vb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; align-items: stretch; }
        .gr-ab-vb-content { display: flex; align-items: center; padding: 60px 80px 60px 100px; }
        .gr-ab-vb-h2 { font-size: 38px; font-weight: 700; color: #222; margin-bottom: 16px; }
        .gr-ab-vb-video { position: relative; height: 650px; overflow: hidden; background: #f0f0f0; }

        /* Play button hover */
        .about-play-btn:hover {
          transform: translate(-50%, -50%) scale(1.08) !important;
          box-shadow: 0 6px 30px rgba(0,0,0,0.18) !important;
        }

        /* ── Shared component overrides ── */
        .about-testimonial-wrap section { background-color: #fff !important; }
        .about-marquee-wrap section { background-color: #fff !important; }
        .about-gallery-wrap .gi-section { background-color: #fff !important; }

        /* ── Tablet (≤991px) ── */
        @media (max-width: 991px) {
          .gr-ab-hero-grid { grid-template-columns: 1fr; gap: 40px; }
          .gr-ab-hero-img { height: 420px; }
          .gr-ab-hero-text { padding-left: 0; }
          .gr-ab-multi-grid { grid-template-columns: repeat(2, 1fr); }
          .gr-ab-vb-grid { grid-template-columns: 1fr; }
          .gr-ab-vb-content { padding: 48px; }
          .gr-ab-vb-video { height: 480px; }
        }

        /* ── Mobile (≤749px) ── */
        @media (max-width: 749px) {
          .gr-ab-page-header { padding: clamp(28px, 6vw, 50px) 0 clamp(30px, 7vw, 60px); }
          .gr-ab-h1 { font-size: clamp(26px, 6.5vw, 40px); }
          .gr-ab-hero-section { padding-block: clamp(48px, 8vw, 80px); }
          .gr-ab-hero-img { height: clamp(240px, 55vw, 420px); }
          .gr-ab-hero-badge { display: none; }
          .gr-ab-hero-h2 { font-size: clamp(22px, 5.5vw, 40px); }
          .gr-ab-multi-section { padding-block: 0 clamp(48px, 8vw, 80px); }
          .gr-ab-multi-h2 { font-size: clamp(24px, 6vw, 40px); margin-bottom: clamp(28px, 5vw, 50px); }
          .gr-ab-multi-grid { grid-template-columns: 1fr; }
          .gr-ab-vb-outer { margin: clamp(48px, 8vw, 80px) 0; }
          .gr-ab-vb-content { padding: clamp(28px, 6vw, 48px) clamp(20px, 5vw, 48px); }
          .gr-ab-vb-h2 { font-size: clamp(20px, 5vw, 38px); }
          .gr-ab-vb-video { height: clamp(260px, 60vw, 480px); }
        }
      `}</style>
    </>
  );
}
