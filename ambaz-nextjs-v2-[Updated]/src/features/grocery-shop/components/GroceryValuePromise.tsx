import Link from 'next/link';

const benefits = [
  'Des prix étudiés en fonction du marché.',
  'Des volumes et conditions d’achat adaptés.',
  'Un approvisionnement pensé pour votre rentabilité.',
];

function ValueDiagram() {
  return (
    <svg className="gvp-diagram" viewBox="0 0 540 300" role="img" aria-labelledby="gvp-diagram-title gvp-diagram-desc">
      <title id="gvp-diagram-title">Notre modèle de création de valeur</title>
      <desc id="gvp-diagram-desc">Achats en gros, regroupement des commandes et conditions négociées contribuent à l’objectif de prix compétitifs et de maîtrise des coûts pour les professionnels.</desc>
      <g fill="none" stroke="#d4bb39" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M96 83v24q0 12 12 12h150q12 0 12 12v20M270 83v68M444 83v24q0 12-12 12H282q-12 0-12 12v20"/>
        <path d="m264 143 6 8 6-8"/>
      </g>
      <g fill="#fff" stroke="#206b49" strokeWidth="1.5">
        <circle cx="96" cy="43" r="29"/><circle cx="270" cy="43" r="29"/><circle cx="444" cy="43" r="29"/>
      </g>
      <g fill="none" stroke="#206b49" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <g transform="translate(80 27)"><path d="M2 11h28l-4 17H6L2 11Zm6 0 8-10 8 10M11 15v9m10-9v9"/></g>
        <g transform="translate(254 27)"><rect x="10" y="1" width="12" height="12" rx="1"/><rect x="1" y="17" width="14" height="13" rx="1"/><rect x="17" y="17" width="14" height="13" rx="1"/><path d="M16 1v4M8 17v5m16-5v5"/></g>
        <g transform="translate(428 27)"><rect x="5" y="4" width="22" height="26" rx="2"/><rect x="11" y="1" width="10" height="6" rx="2" fill="#fff"/><path d="m10 17 4 4 8-8M10 25h12"/></g>
      </g>
      <g fill="#17392b" fontSize="15" fontWeight="600" textAnchor="middle">
        <text x="96" y="101">Achats en gros</text><text x="270" y="101">Regroupement</text><text x="444" y="101">Conditions claires</text>
      </g>
      <rect x="142" y="160" width="256" height="111" rx="12" fill="#eef4e9"/>
      <circle cx="270" cy="188" r="19" fill="#206b49"/>
      <path d="m260 195 7-8 5 4 8-11m-7 0h7v7" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <g textAnchor="middle">
        <text x="270" y="229" fill="#17392b" fontSize="19" fontWeight="700">Prix compétitifs</text>
        <text x="270" y="249" fill="#34493b" fontSize="14">Objectif : préserver votre marge</text>
      </g>
    </svg>
  );
}

export function GroceryValuePromise() {
  return (
    <section className="gvp-section" aria-labelledby="gvp-title">
      <div className="container-main gvp-grid">
        <div className="gvp-copy">
          <p className="gvp-eyebrow">Nos engagements</p>
          <h2 id="gvp-title">Mieux acheter, mieux revendre.</h2>
          <p className="gvp-description">Grâce aux achats en gros et au regroupement des commandes, MASSASSI-AGRO vise des prix compétitifs et des conditions adaptées aux professionnels du marché.</p>
          <ul className="gvp-benefits">
            {benefits.map(benefit => <li key={benefit}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#206b49" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>{benefit}</span></li>)}
          </ul>
          <Link href="/grocery/shop" className="gvp-link">Découvrir nos produits <span aria-hidden="true">↗</span></Link>
          <p className="gvp-note">Tarifs et conditions à confirmer avant engagement.</p>
        </div>
        <div className="gvp-visual"><ValueDiagram /></div>
      </div>
      <style>{`
        .gvp-section { background: #fff; padding-block: clamp(24px, 4vw, 52px); }
        .gvp-grid { display: grid; grid-template-columns: minmax(0,1fr); gap: 28px; align-items: center; }
        .gvp-copy { min-width: 0; max-width: 620px; }
        .gvp-eyebrow { color: #206b49; font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; margin: 0 0 12px; }
        .gvp-copy h2 { font-size: clamp(29px,3.5vw,44px); font-weight: 700; line-height: 1.15; letter-spacing: -.025em; color: #17392b; margin: 0 0 17px; }
        .gvp-description { color: #000; font-size: 16px; line-height: 1.65; margin: 0 0 18px; }
        .gvp-benefits { list-style: none; padding: 0; margin: 0 0 20px; display: grid; gap: 10px; }
        .gvp-benefits li { display: flex; align-items: start; gap: 9px; color: #000; font-size: 15px; line-height: 1.55; }
        .gvp-benefits svg { flex: 0 0 18px; margin-top: 2px; }
        .gvp-link { display: inline-flex; gap: 8px; align-items: center; color: #206b49; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; }
        .gvp-link:focus-visible { outline: 2px solid #206b49; outline-offset: 4px; }
        .gvp-note { color: #000; font-size: 12px; margin: 10px 0 0; }
        .gvp-visual { min-width: 0; display: grid; place-items: center; }
        .gvp-diagram { width: 100%; height: auto; max-width: 600px; font-family: var(--font-sans); }
        @media (min-width: 992px) { .gvp-grid { grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap: clamp(36px,5vw,72px); } }
      `}</style>
    </section>
  );
}
