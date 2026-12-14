'use client';

import { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

/* Offres par type d'acheteur. Les conditionnements cités viennent des données produits ;
   vente en gros uniquement, avec un minimum de commande par produit. */
const offers = [
  {
    key: 'grossiste',
    label: 'Grossistes et revendeurs',
    title: 'Des volumes au sac et au carton, pour la revente',
    text: 'Vous indiquez le nombre de sacs ou de cartons par produit. Nous vérifions la disponibilité chez nos fournisseurs et confirmons le prix selon le volume commandé.',
    facts: [
      ['Conditionnements', 'Sacs de 25 kg (50 kg pour le mil), cartons de 6 à 19 kg, caisses'],
      ['Produits courants', 'Oignons (1er ou 2e choix), pomme de terre, carotte, mil, agrumes, pommes'],
      ['Rythme', 'Commande ponctuelle ou régulière, fréquence à préciser'],
      ['Minimum', 'Exigé pour chaque produit, selon le conditionnement'],
    ],
  },
  {
    key: 'restaurant',
    label: 'Restaurants',
    title: 'Légumes, épices et huiles pour la cuisine',
    text: 'Préparez vos achats selon vos menus et vos services à venir. Pour un approvisionnement régulier, indiquez les quantités et la fréquence souhaitées dans votre commande.',
    facts: [
      ['Conditionnements', 'Caisse de 5 kg, cartons de 10 kg, sacs de 25 kg, bouteilles de 1 L et 5 L'],
      ['Produits courants', 'Poivron, gingembre, oignons, pomme de terre, huile d’olive'],
      ['Rythme', 'Approvisionnement régulier ou commande ponctuelle'],
      ['Minimum', 'Exigé pour chaque produit, selon le conditionnement'],
    ],
  },
  {
    key: 'hotel',
    label: 'Hôtels',
    title: 'Un approvisionnement en volume pour les cuisines et les buffets',
    text: 'Regroupez tous vos produits dans une seule commande : fruits au carton, légumes au sac, huiles en bouteille. Chaque produit garde son conditionnement et sa quantité.',
    facts: [
      ['Conditionnements', 'Cartons de 6 à 19 kg, caisses de 5 à 20 kg, sacs de 25 kg, bouteilles de 5 L'],
      ['Produits courants', 'Fruits frais, oignons, pomme de terre, carotte, huile d’olive'],
      ['Rythme', 'Approvisionnement régulier ou commande ponctuelle'],
      ['Minimum', 'Exigé pour chaque produit, selon le conditionnement'],
    ],
  },
] as const;

export function AudienceSection() {
  const [i, setI] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const offer = offers[i];

  const choose = (n: number, focus = false) => {
    setI(n);
    if (focus) tabRefs.current[n]?.focus();
  };
  const onKey = (e: React.KeyboardEvent, n: number) => {
    const last = offers.length - 1;
    const to = e.key === 'ArrowRight' ? (n === last ? 0 : n + 1)
      : e.key === 'ArrowLeft' ? (n === 0 ? last : n - 1)
      : e.key === 'Home' ? 0 : e.key === 'End' ? last : null;
    if (to === null) return;
    e.preventDefault();
    choose(to, true);
  };

  /* Pré-sélectionne le profil dans le formulaire de commande, puis l'ouvre. */
  const ask = () => {
    window.dispatchEvent(new CustomEvent('devis:profile', { detail: offer.key }));
    document.getElementById('commande')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="aud hm m-section m-soft" aria-labelledby="aud-title">
      <div className="container-main">
        <div className="aud-head">
          <p className="m-eyebrow">Pour qui</p>
          <h2 id="aud-title" className="m-h2">Une offre adaptée à votre activité</h2>
          <p className="m-lead">Vente en gros uniquement, par volume. Conditionnements, produits et rythme de commande selon votre métier.</p>
        </div>

        <div className="hm-tabs" role="tablist" aria-label="Type d’acheteur">
          {offers.map((o, n) => (
            <button
              key={o.key}
              ref={(el) => { tabRefs.current[n] = el; }}
              type="button"
              role="tab"
              id={`aud-tab-${o.key}`}
              aria-selected={n === i}
              aria-controls={`aud-panel-${o.key}`}
              tabIndex={n === i ? 0 : -1}
              className="hm-tab"
              onClick={() => choose(n)}
              onKeyDown={(e) => onKey(e, n)}
            >
              {o.label}
            </button>
          ))}
        </div>

        <div className="aud-panel" role="tabpanel" id={`aud-panel-${offer.key}`} aria-labelledby={`aud-tab-${offer.key}`} key={offer.key}>
          <div className="aud-text">
            <h3 className="aud-name">{offer.title}</h3>
            <p className="aud-intro">{offer.text}</p>
            <div className="aud-actions">
              <button type="button" className="hm-btn hm-btn-primary" onClick={ask}>
                Passer commande
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <p className="aud-note">Prix et quantités confirmés avec votre commande. Enlèvement et transport à la charge de l’acheteur.</p>
            </div>
          </div>

          <dl className="aud-facts">
            {offer.facts.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
      </div>

      <style>{`
        .aud-head { display: flex; flex-direction: column; gap: 12px; margin-bottom: 32px; }
        .aud-head .m-eyebrow { margin: 0; }
        .aud-panel { display: grid; gap: 32px; animation: audIn 240ms var(--m-ease); }
        .aud-text { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
        .aud-name { margin: 0; font-size: clamp(24px, 2.4vw, 32px); font-weight: 600; line-height: 1.2; letter-spacing: -0.01em; color: var(--m-ink); max-width: 24ch; }
        .aud-intro { margin: 0; font-size: var(--m-fs-body); line-height: 1.6; color: var(--m-ink-2); max-width: 52ch; }
        .aud-actions { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; margin-top: 4px; }
        .aud-note { margin: 0; font-size: 13px; line-height: 1.5; color: var(--m-ink-2); max-width: 420px; }
        .aud-facts { margin: 0; padding: 8px 24px; background: #fff; border: 1px solid var(--m-line); border-radius: 12px; align-self: start; }
        .aud-facts > div { display: grid; grid-template-columns: 160px minmax(0, 1fr); gap: 16px; padding-block: 16px; border-top: 1px solid var(--m-line); font-size: 15px; line-height: 1.5; }
        .aud-facts > div:first-child { border-top: 0; }
        .aud-facts dt { color: var(--m-ink-2); }
        .aud-facts dd { margin: 0; font-weight: 500; color: var(--m-ink); }
        @keyframes audIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        @media (min-width: 900px) {
          .aud-panel { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 64px; }
        }
        @media (max-width: 639px) {
          .aud-actions .hm-btn { width: 100%; }
          .aud-facts { padding: 4px 16px; }
          .aud-facts > div { grid-template-columns: 1fr; gap: 4px; }
        }
        @media (prefers-reduced-motion: reduce) { .aud-panel { animation: none; } }
      `}</style>
    </section>
  );
}
