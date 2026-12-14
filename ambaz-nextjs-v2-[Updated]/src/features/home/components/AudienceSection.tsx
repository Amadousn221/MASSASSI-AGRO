
const audiences = [
  {
    title: 'Grossistes et revendeurs',
    text: 'Oignons en 1er ou 2e choix, pommes de terre et carottes en sacs de 25 kg, mil en sacs de 50 kg. Indiquez la fréquence si vous commandez chaque semaine.',
  },
  {
    title: 'Détaillants et commerçants',
    text: 'Agrumes, pommes, kiwis et raisins en cartons de 6 à 19 kg, miel et huiles en bouteilles de 1 L. Regroupez tout dans une seule demande.',
  },
  {
    title: 'Restaurants et hôtels',
    text: 'Poivrons en caisse de 5 kg, gingembre en carton de 10 kg, huile d’olive en 5 L, légumes au sac pour la cuisine.',
  },
];

export function AudienceSection() {
  return (
    <section className="aud m-section m-soft" aria-labelledby="aud-title">
      <div className="container-main">
        <div className="aud-head">
          <div>
            <p className="m-eyebrow">Pour qui</p>
            <h2 id="aud-title" className="m-h2 aud-title">
              Sac, carton ou bouteille selon votre activité
            </h2>
          </div>
          <p className="m-lead aud-intro">
            Les conditionnements disponibles changent d&apos;un produit à l&apos;autre. Voici par où
            commencer selon ce que vous faites de la marchandise.
          </p>
        </div>

        <ul className="aud-list">
          {audiences.map(({ title, text }) => (
            <li key={title} className="aud-row">
              <div className="aud-row-title">
                                <h3 className="m-h4">{title}</h3>
              </div>
              <p className="aud-row-text">{text}</p>
            </li>
          ))}
        </ul>

        <div className="aud-cta">
          <a href="#devis" className="m-btn m-btn-auto">
            Demander un devis
          </a>
          <p className="m-small aud-note">
            Prix et quantités confirmés sur le devis. Enlèvement et transport à la charge de
            l&apos;acheteur.
          </p>
        </div>
      </div>

      <style>{`
        .aud-head { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); gap: 64px; align-items: end; padding-bottom: 32px; }
        .aud-title { margin-top: 12px; max-width: 560px; }
        .aud-intro { margin: 0; }

        .aud-list { margin: 0; padding: 0; list-style: none; border-bottom: 1px solid var(--m-line); }
        .aud-row {
          position: relative; display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); gap: 64px; align-items: start;
          padding-block: 24px; border-top: 1px solid var(--m-line); outline: none;
        }
        .aud-row::before { content: ''; position: absolute; left: 0; top: -1px; height: 1px; width: 100%; background: var(--m-green); transform: scaleX(0); transform-origin: left; transition: transform 320ms var(--m-ease); }
        .aud-row:hover::before { transform: scaleX(1); }
        .aud-row-title { display: flex; align-items: center; gap: 16px; }
        .aud-row-title svg { flex: none; }
        .aud-row-title h3 { margin: 0; color: var(--m-ink); }
        .aud-row-text { margin: 0; font-size: var(--m-fs-body); line-height: 1.65; color: var(--m-ink); }

        .aud-cta { display: flex; align-items: center; flex-wrap: wrap; gap: 16px 28px; padding-top: 32px; }
        .aud-note { margin: 0; max-width: 520px; }

        @media (max-width: 900px) {
          .aud-head { grid-template-columns: 1fr; gap: 16px; padding-bottom: 24px; }
          .aud-row { grid-template-columns: 1fr; gap: 10px; padding-block: 20px; }
        }
        @media (prefers-reduced-motion: reduce) { .aud-row::before { transition: none; } }
      `}</style>
    </section>
  );
}
