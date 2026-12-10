import Link from 'next/link';

const services = [
  'Des achats centralisés auprès de grands fournisseurs agricoles.',
  'Des volumes et conditionnements adaptés à votre activité.',
  'Des commandes regroupées et des livraisons organisées par secteur à Dakar.',
];

const profiles = [
  {
    id: 'bulk',
    title: 'Grands acheteurs',
    description: 'Structurez vos achats de gros volumes avec un interlocuteur unique.',
    benefits: ['Planification des besoins et des volumes', 'Conditions d’achat adaptées aux quantités', 'Coordination des approvisionnements'],
  },
  {
    id: 'wholesale',
    title: 'Grossistes',
    description: 'Organisez vos réassorts pour mieux répondre à la demande de vos propres clients.',
    benefits: ['Sélection de produits destinés à la revente', 'Conditionnements adaptés aux achats en gros', 'Anticipation des besoins de stock'],
  },
  {
    id: 'retail',
    title: 'Revendeurs et détaillants',
    description: 'Simplifiez vos achats grâce au regroupement des demandes des commerçants d’un même secteur.',
    benefits: ['Achats mutualisés par zone', 'Quantités adaptées à votre commerce', 'Livraisons groupées selon un jour convenu'],
  },
] as const;

function ProfileIcon({ id }: { id: typeof profiles[number]['id'] }) {
  return (
    <svg aria-hidden="true" focusable="false" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      {id === 'bulk' && <><path d="M2 9 12 3l10 6v12H2V9ZM6 21V11h12v10M6 15h12m-12 3h12"/></>}
      {id === 'wholesale' && <><rect x="8" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M12 3v3m-5 7v3m10-3v3"/></>}
      {id === 'retail' && <><path d="M3 9 5 4h14l2 5v3a3 3 0 0 1-5 2 3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-5-2V9Zm0 0h18M9 4 8 9m7-5 1 5M5 15v6h14v-6M9 21v-5h5v5"/></>}
    </svg>
  );
}

function Arrow() {
  return <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>;
}

export function GroceryFullBanner() {
  return (
    <section className="gfb-section" aria-labelledby="gfb-title">
      <div className="container-main gfb-wrap">
        <div className="gfb-content">
          <p className="gfb-eyebrow">Notre offre</p>
          <h2 className="gfb-title" id="gfb-title">Une offre pensée pour les professionnels de la distribution.</h2>
          <p className="gfb-description">MASSASSI-AGRO se positionne comme fournisseur et distributeur de produits agricoles. Notre modèle vise à rapprocher les grandes sources d’approvisionnement des professionnels qui alimentent les marchés et commerces de Dakar.</p>
          <ul className="gfb-services">
            {services.map(service => (
              <li key={service}>
                <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></svg>
                <span>{service}</span>
              </li>
            ))}
          </ul>
          <Link href="/grocery/about#offres" className="gfb-btn">Découvrir notre offre <Arrow /></Link>
        </div>
        <div className="gfb-card">
          <p className="gfb-card-eyebrow">À qui s’adresse notre offre ?</p>
          <h3>À chaque activité, ses besoins.</h3>
          <ul className="gfb-profiles">
            {profiles.map(profile => (
              <li key={profile.id}>
                <span className="gfb-profile-icon"><ProfileIcon id={profile.id}/></span>
                <div>
                  <h4>{profile.title}</h4>
                  <p>{profile.description}</p>
                  <ul className="gfb-benefits">
                    {profile.benefits.map(benefit => <li key={benefit}>{benefit}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
          <p className="gfb-note">Offre en préparation : tarifs, volumes, zones et créneaux à confirmer avant engagement.</p>
        </div>
      </div>
      <style>{`
        .gfb-section { background: #17392b; padding-block: clamp(42px, 6vw, 80px); }
        .gfb-wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: 36px; align-items: start; }
        .gfb-content { color: #fff; min-width: 0; align-self: center; }
        .gfb-eyebrow { font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #d5ed83; margin: 0 0 16px; }
        .gfb-title { color: #fff; font-size: clamp(29px, 3.6vw, 46px); font-weight: 700; line-height: 1.13; letter-spacing: -.025em; margin: 0 0 20px; }
        .gfb-description { max-width: 590px; font-size: 16px; line-height: 1.7; color: #ffffff; margin: 0 0 23px; }
        .gfb-services { list-style: none; padding: 0; margin: 0 0 28px; display: grid; gap: 13px; }
        .gfb-services li { display: flex; align-items: flex-start; gap: 11px; color: #ffffff; font-size: 15px; line-height: 1.6; }
        .gfb-services li span { color: #ffffff; }
        .gfb-services svg { flex: 0 0 19px; color: #d5ed83; margin-top: 2px; }
        .gfb-btn { display: inline-flex; align-items: center; gap: 8px; color: #d5ed83; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 5px; }
        .gfb-btn:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
        .gfb-card { background: #faf9f5; padding: clamp(23px, 3.4vw, 42px); border-radius: 15px; min-width: 0; color: #1f3326; }
        .gfb-card-eyebrow { color: #206b49; text-transform: uppercase; font-size: 11px; letter-spacing: .08em; font-weight: 700; margin: 0 0 9px; }
        .gfb-card h3 { color: #000000; font-size: clamp(23px, 2.5vw, 32px); font-weight: 700; line-height: 1.2; letter-spacing: -.02em; margin: 0 0 22px; }
        .gfb-profiles { list-style: none; padding: 0; margin: 0; }
        .gfb-profiles > li { display: grid; grid-template-columns: 48px minmax(0,1fr); align-items: start; gap: 15px; padding: 19px 0; border-top: 1px solid #dce3d8; }
        .gfb-profile-icon { width: 48px; height: 48px; border-radius: 50%; background: #e9f1e5; color: #206b49; display: grid; place-items: center; }
        .gfb-profiles h4 { color: #000000; font-size: 18px; line-height: 1.25; font-weight: 700; margin: 0 0 5px; }
        .gfb-profiles p { color: #000000; font-size: 14px; line-height: 1.6; margin: 0; }
        .gfb-benefits { list-style: disc; padding-left: 17px; margin: 8px 0 0; display: grid; gap: 3px; }
        .gfb-benefits li { color: #000000; font-size: 13px; line-height: 1.55; padding: 0; }
        .gfb-benefits li::marker { color: #206b49; }
        .gfb-card p:not(.gfb-card-eyebrow) { color: #000000; }
        .gfb-note { color: #000000; font-size: 12px; line-height: 1.55; border-top: 1px solid #dce3d8; padding-top: 16px; margin: 0; }
        @media (min-width: 992px) { .gfb-wrap { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(38px, 5vw, 76px); } }
        @media (max-width: 480px) { .gfb-profiles > li { grid-template-columns: 40px minmax(0,1fr); gap: 12px; } .gfb-profile-icon { width: 40px; height: 40px; } .gfb-profile-icon svg { width: 23px; height: 23px; } }
      `}</style>
    </section>
  );
}
