import Link from 'next/link';

// Ambaz Nutrition image-with-text layout, with an original scalable supply-chain diagram.
function SupplyChainDiagram() {
  return (
    <svg className="massassi-intro-diagram" viewBox="0 0 580 410" role="img" aria-labelledby="massassi-chain-title massassi-chain-desc" xmlns="http://www.w3.org/2000/svg">
      <title id="massassi-chain-title">La chaîne d’approvisionnement MASSASSI-AGRO</title>
      <desc id="massassi-chain-desc">Producteurs et grands fournisseurs, puis MASSASSI-AGRO pour les achats en gros, le regroupement et la préparation, puis la distribution par secteur et enfin les grossistes, revendeurs et détaillants.</desc>
      <g fill="none" stroke="#d4bb39" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M154 75H335"/>
        <path d="M425 75H526Q556 75 556 105V234Q556 264 526 264H425"/>
        <path d="M335 264H154"/>
        <path d="m318 69 6 6-6 6m127 177-6 6 6 6m-272-12-6 6 6 6"/>
      </g>
      <g stroke="#206b49" strokeWidth="1.5">
        <circle cx="110" cy="75" r="44" fill="#fff"/>
        <circle cx="380" cy="75" r="44" fill="#206b49"/>
        <circle cx="380" cy="264" r="44" fill="#fff"/>
        <circle cx="110" cy="264" r="44" fill="#fff"/>
      </g>
      {/* Agricultural suppliers: produce crate and sprout. */}
      <g transform="translate(82 47)" stroke="#206b49" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 29h42l-4 20H11L7 29Zm-2 0h46M13 39h30M21 32v14m14-14v14"/>
        <path d="M28 28V14m0 7C16 21 12 16 12 8c9 0 16 5 16 13Zm0-4C28 8 35 3 45 3c0 9-6 14-17 14Z"/>
      </g>
      {/* MASSASSI-AGRO: aggregation / distribution hub. */}
      <g transform="translate(352 47)" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 22 28 6l24 16M8 21v29h40V21M4 50h48M15 26h26"/>
        <path d="M14 38h14v12H14zm14 0h14v12H28zm-7-12h14v12H21zm0 16v4m14-4v4m-7-16v4"/>
      </g>
      {/* Distribution: delivery vehicle. */}
      <g transform="translate(352 236)" stroke="#206b49" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12h32v29H20m15 0h6m-6-23h10l8 10v13h-5M35 28h18M5 20h14M2 26h12M7 32h12"/>
        <circle cx="14" cy="42" r="6"/><circle cx="44" cy="42" r="6"/>
      </g>
      {/* Professional customers: storefront. */}
      <g transform="translate(82 236)" stroke="#206b49" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 23 11 8h34l5 15v4c-3 5-8 5-11 0-3 5-8 5-11 0-3 5-8 5-11 0-3 5-8 5-11 0V23Zm0 0h44M17 23l3-15m8 15V8m11 15-3-15M9 32v18h38V32M5 50h46"/>
        <path d="M28 50V35h12v15M15 35h8v9h-8z"/>
      </g>
      <g textAnchor="middle" fill="#192a20" fontSize="18" fontWeight="700">
        <text x="110" y="141">Fournisseurs</text>
        <text x="380" y="141">MASSASSI-AGRO</text>
        <text x="380" y="330">Distribution</text>
        <text x="110" y="330">Grossistes et</text>
        <text x="110" y="351">détaillants</text>
      </g>
      <g textAnchor="middle" fill="#536057" fontSize="15" fontWeight="400">
        <text x="110" y="163">Producteurs et</text>
        <text x="110" y="182">grands fournisseurs</text>
        <text x="380" y="163">Achats en gros,</text>
        <text x="380" y="182">regroupement et préparation</text>
        <text x="380" y="352">Livraison par</text>
        <text x="380" y="371">secteur à Dakar</text>
        <text x="110" y="373">Revendeurs et</text>
        <text x="110" y="392">commerces de proximité</text>
      </g>
    </svg>
  );
}

export function GroceryIntroduction() {
  return (
    <section className="massassi-intro" aria-labelledby="massassi-intro-title">
      <div className="container-main massassi-intro-grid">
        <div className="massassi-intro-copy">
          <p className="massassi-intro-eyebrow">Notre positionnement</p>
          <h2 id="massassi-intro-title">Un maillon clé de la chaîne d’approvisionnement.</h2>
          <span className="massassi-intro-rule" aria-hidden="true" />
          <p>Nous relions les grands fournisseurs agricoles aux marchés de Dakar en organisant les achats en gros, le regroupement des commandes et la distribution vers les grossistes, revendeurs et détaillants.</p>
          <p>Notre ambition : simplifier l’approvisionnement des professionnels grâce à des livraisons organisées par secteur.</p>
          <Link href="/grocery/about" className="massassi-intro-cta">
            Découvrir MASSASSI-AGRO
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>
          </Link>
        </div>
        <div className="massassi-intro-visual"><SupplyChainDiagram /></div>
      </div>
      <style>{`
        .massassi-intro { background: #fff; }
        .massassi-intro-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 30px; align-items: center; }
        .massassi-intro-copy { max-width: 650px; min-width: 0; }
        .massassi-intro-eyebrow { font-size: 13px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #206b49; margin: 0 0 14px; }
        .massassi-intro-copy h2 { font-size: clamp(29px, 3.3vw, 46px); font-weight: 700; line-height: 1.15; letter-spacing: -.025em; color: #17392b; margin: 0 0 17px; }
        .massassi-intro-rule { display: block; width: 54px; height: 3px; background: #d4bb39; margin-bottom: 20px; }
        .massassi-intro-copy > p:not(.massassi-intro-eyebrow) { font-size: 16px; line-height: 1.75; color: #565d57; margin: 0 0 16px; }
        .massassi-intro-cta { display: inline-flex; align-items: center; gap: 9px; background: #206b49; color: white; font-size: 14px; font-weight: 600; padding: 14px 25px; border-radius: 40px; text-decoration: none; margin-top: 10px; }
        .massassi-intro-cta:hover { background: #174d36; }
        .massassi-intro-cta:focus-visible { outline: 2px solid #206b49; outline-offset: 4px; }
        .massassi-intro-visual { min-width: 0; width: 100%; display: flex; align-items: center; justify-content: center; }
        .massassi-intro-diagram { display: block; width: 100%; max-width: 640px; height: auto; font-family: var(--font-sans); }
        @media (min-width: 992px) {
          .massassi-intro-grid { grid-template-columns: minmax(0, .95fr) minmax(0, 1.05fr); gap: clamp(36px, 5vw, 72px); }
        }
        @media (max-width: 480px) {
          .massassi-intro-grid { gap: 24px; }
        }
      `}</style>
    </section>
  );
}
