import Link from 'next/link';

const steps = [
  { number: '01', title: 'Sélectionnez vos produits', description: 'Consultez le catalogue et préparez les quantités nécessaires à votre activité.', icon: 'basket' },
  { number: '02', title: 'Confirmez votre demande', description: 'Validez les quantités, les tarifs, les disponibilités et les conditions de livraison.', icon: 'clipboard' },
  { number: '03', title: 'Nous regroupons les achats', description: 'Nous organisons les achats auprès des fournisseurs et préparons les commandes par secteur.', icon: 'boxes' },
  { number: '04', title: 'Recevez vos produits', description: 'Une tournée de livraison est organisée dans votre zone, selon le créneau convenu.', icon: 'truck' },
] as const;

function StepIcon({ icon }: { icon: typeof steps[number]['icon'] }) {
  return (
    <svg aria-hidden="true" focusable="false" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      {icon === 'basket' && <><path d="m3 10 2 10h14l2-10H3ZM7 10l5-7 5 7M9 13v4m6-4v4M2 10h20"/></>}
      {icon === 'clipboard' && <><rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="#fff"/><path d="m8.5 13 2.5 2.5 4.5-5M8 18h8"/></>}
      {icon === 'boxes' && <><rect x="8" y="2" width="8" height="8" rx="1"/><rect x="2" y="12" width="9" height="9" rx="1"/><rect x="13" y="12" width="9" height="9" rx="1"/><path d="M12 2v3M6.5 12v3m11-3v3"/></>}
      {icon === 'truck' && <><path d="M2 5h13v13H7m8 0h2m-2-10h4l3 4v6h-2M2 18h1M15 12h7M4 9h6m-8 4h6"/><circle cx="5" cy="18" r="2.5" fill="#fff"/><circle cx="19" cy="18" r="2.5" fill="#fff"/></>}
    </svg>
  );
}

export function GroceryOrderProcess() {
  return (
    <section className="gop-section" aria-labelledby="gop-title">
      <div className="container-main">
        <div className="gop-heading">
          <p className="gop-eyebrow">Comment ça marche ?</p>
          <h2 id="gop-title">De votre demande à la livraison.</h2>
          <p className="gop-intro">Un parcours en quatre étapes, pensé pour simplifier l’approvisionnement des professionnels.</p>
        </div>
        <ol className="gop-roadmap" aria-label="Les quatre étapes de l’approvisionnement">
          {steps.map(step => (
            <li className="gop-step" key={step.number}>
              <div className="gop-marker" aria-hidden="true">
                <StepIcon icon={step.icon} />
                <span className="gop-number">{step.number}</span>
              </div>
              <div className="gop-step-copy">
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="gop-bottom">
          <Link href="/grocery/about#fonctionnement" className="gop-link">En savoir plus sur notre fonctionnement <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg></Link>
          <p>Parcours prévu pour le pilote. Zones et créneaux de livraison à confirmer.</p>
        </div>
      </div>
      <style>{`
        .gop-section { background: #fff; padding-block: clamp(24px, 4vw, 52px); }
        .gop-heading { max-width: 760px; margin: 0 auto 42px; text-align: center; }
        .gop-eyebrow { color: #206b49; font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; margin: 0 0 12px; }
        .gop-heading h2 { font-size: clamp(29px, 3.5vw, 44px); font-weight: 700; letter-spacing: -.025em; line-height: 1.15; color: #17392b; margin: 0 0 14px; }
        .gop-intro { font-size: 16px; line-height: 1.65; color: #56635a; margin: 0; }
        .gop-roadmap { display: grid; grid-template-columns: 1fr; list-style: none; padding: 0; margin: 0; gap: 0; }
        .gop-step { position: relative; display: grid; grid-template-columns: 72px minmax(0,1fr); align-items: start; gap: 20px; padding-bottom: 30px; }
        .gop-step:last-child { padding-bottom: 0; }
        .gop-step:not(:last-child)::after { content: ''; position: absolute; left: 35px; top: 72px; bottom: 0; border-left: 1px dashed #a9c4a8; }
        .gop-marker { width: 72px; height: 72px; border: 1px solid #b5c9b4; background: #fff; color: #206b49; border-radius: 50%; position: relative; display: grid; place-items: center; }
        .gop-number { position: absolute; top: -5px; right: -5px; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; border: 2px solid #fff; background: #206b49; color: #fff; font-size: 11px; font-weight: 700; }
        .gop-step h3 { font-size: 19px; line-height: 1.3; font-weight: 700; color: #202a22; margin: 5px 0 8px; }
        .gop-step p { color: #56635a; font-size: 15px; line-height: 1.65; margin: 0; }
        .gop-bottom { text-align: center; margin-top: 32px; }
        .gop-link { display: inline-flex; align-items: center; gap: 6px; color: #206b49; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; }
        .gop-link:focus-visible { outline: 2px solid #206b49; outline-offset: 4px; }
        .gop-bottom p { font-size: 12px; color: #56635a; margin: 12px 0 0; line-height: 1.5; }
        @media (min-width: 992px) {
          .gop-heading { margin-bottom: 52px; }
          .gop-roadmap { grid-template-columns: repeat(4, minmax(0,1fr)); }
          .gop-step { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 0 14px; gap: 20px; }
          .gop-marker { width: 88px; height: 88px; }
          .gop-step:not(:last-child)::after { left: calc(50% + 44px); right: calc(-50% + 44px); top: 44px; bottom: auto; border-left: 0; border-top: 1px dashed #a9c4a8; }
          .gop-step h3 { margin-top: 0; font-size: 20px; }
          .gop-step p { max-width: 260px; margin-inline: auto; }
          .gop-bottom { margin-top: 40px; }
        }
      `}</style>
    </section>
  );
}
