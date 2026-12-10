import Link from 'next/link';

const benefits = [
  'Des prix étudiés en fonction du marché.',
  'Des quantités adaptées à chaque profil.',
  'Des conditions claires et des achats simplifiés.',
];

function ValueDiagram() {
  const customers = [
    { x: 54, label: 'Fournisseurs', sub: 'et revendeurs', icon: 'supply' },
    { x: 162, label: 'Grossistes', sub: 'et distributeurs', icon: 'boxes' },
    { x: 270, label: 'Commerçants', sub: 'et détaillants', icon: 'store' },
    { x: 378, label: 'Restaurants', sub: 'et hôtels', icon: 'food' },
    { x: 486, label: 'Particuliers', sub: 'selon l’offre', icon: 'people' },
  ] as const;
  return (
    <svg className="gvp-diagram" viewBox="0 0 540 360" role="img" aria-labelledby="gvp-diagram-title gvp-diagram-desc">
      <title id="gvp-diagram-title">Des fournisseurs à tous les profils d’acheteurs</title>
      <desc id="gvp-diagram-desc">Les producteurs et grands fournisseurs alimentent MASSASSI-AGRO, qui vise à proposer des conditions adaptées aux fournisseurs, grossistes, commerçants, restaurants, hôtels et, selon l’offre, particuliers.</desc>
      <g stroke="#d4bb39" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M270 69v20M270 211v25M54 254v-18h432v18M162 236v18M270 236v18M378 236v18"/>
        <path d="m265 82 5 7 5-7"/>
      </g>
      <circle cx="270" cy="31" r="25" stroke="#206b49" strokeWidth="1.4" fill="#fff"/>
      <g stroke="#206b49" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M257 31h26l-4 13h-18zM265 34v7m10-7v7M270 31V18m0 7c-9 0-12-5-12-10 7 0 12 4 12 10Zm0-3c0-6 5-10 12-10 0 6-5 10-12 10Z"/>
      </g>
      <text x="304" y="27" fill="#17392b" fontSize="15" fontWeight="700">Fournisseurs agricoles</text>
      <text x="304" y="44" fill="#34493b" fontSize="12">Producteurs et grands fournisseurs</text>
      <circle cx="270" cy="120" r="30" fill="#206b49"/>
      <g transform="translate(254 104)" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12 16 2l14 10M5 11v18h22V11M11 29V17h10v12M11 23h10M16 17v12"/>
        <path d="M8 13h16"/>
      </g>
      <g textAnchor="middle" fill="#17392b">
        <text x="270" y="172" fontSize="21" fontWeight="700">MASSASSI-AGRO</text>
        <text x="270" y="191" fontSize="13">Achats en gros · Distribution</text>
        <text x="270" y="208" fontSize="12">Objectif : des prix compétitifs</text>
      </g>
      {customers.map(customer => (
        <g key={customer.icon} transform={`translate(${customer.x} 279)`}>
          <circle r="25" stroke="#206b49" strokeWidth="1.4" fill="#fff"/>
          <g stroke="#206b49" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" transform="translate(-13 -13)">
            {customer.icon === 'supply' && <><path d="M2 9 13 3l11 6v15H2zM6 24V12h14v12M6 16h14m-14 4h14"/></>}
            {customer.icon === 'boxes' && <><rect x="8" y="1" width="10" height="10" rx="1"/><rect x="1" y="14" width="11" height="11" rx="1"/><rect x="14" y="14" width="11" height="11" rx="1"/><path d="M13 1v4M6 14v4m14-4v4"/></>}
            {customer.icon === 'store' && <><path d="M2 10 5 3h16l3 7v4H2zM5 14v10h16V14M10 24v-7h6v7M8 3l-2 7m12-7 2 7M13 3v7"/></>}
            {customer.icon === 'food' && <><path d="M3 2v8a4 4 0 0 0 8 0V2M7 2v22M18 2c-4 4-4 10 0 13h4M22 2v22"/></>}
            {customer.icon === 'people' && <><circle cx="13" cy="7" r="4"/><path d="M5 23v-3a8 8 0 0 1 16 0v3M2 23h22"/></>}
          </g>
          <text y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#17392b">{customer.label}</text>
          <text y="60" textAnchor="middle" fontSize="11.5" fill="#34493b">{customer.sub}</text>
        </g>
      ))}
    </svg>
  );
}

export function GroceryValuePromise() {
  return (
    <section className="gvp-section" aria-labelledby="gvp-title">
      <div className="container-main gvp-grid">
        <div className="gvp-copy">
          <p className="gvp-eyebrow">Nos engagements</p>
          <h2 id="gvp-title">Des opportunités pour chaque acheteur.</h2>
          <p className="gvp-description">Des grands fournisseurs aux acheteurs du quotidien, MASSASSI-AGRO vise à rendre les produits agricoles plus accessibles grâce à une distribution organisée et à des prix compétitifs.</p>
          <ul className="gvp-benefits">
            {benefits.map(benefit => <li key={benefit}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#206b49" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>{benefit}</span></li>)}
          </ul>
          <Link href="/grocery/shop" className="gvp-link">Découvrir nos produits <span aria-hidden="true">↗</span></Link>
          <p className="gvp-note">Tarifs, conditions et accès des particuliers à confirmer selon l’offre.</p>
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
