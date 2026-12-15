import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

/* Offre par type d'acheteur. Les conditionnements cités viennent des données produits ;
   vente en gros uniquement, avec un minimum de commande par produit. */
const targets = [
  ['Grossistes et revendeurs', 'sacs de 25 kg (50 kg pour le mil) et cartons de 6 à 19 kg, pour reconstituer votre stock selon vos ventes.'],
  ['Restaurants', 'caisses de 5 kg, cartons de 10 kg et bouteilles d’huile de 1 L et 5 L, selon vos menus et vos services.'],
  ['Hôtels', 'approvisionnement régulier en fruits, légumes et huiles pour les cuisines et les buffets, avec une fréquence à préciser.'],
] as const;

export function AudienceSection() {
  return (
    <section className="aud hm m-section m-soft" aria-labelledby="aud-title">
      <div className="container-main aud-grid">
        <div className="aud-text">
          <p className="m-eyebrow">Pour qui</p>
          <h2 id="aud-title" className="m-h2">Une offre adaptée à votre activité</h2>
          <p className="aud-intro">
            Nous vendons uniquement en gros, par volume : pas de vente au détail ni à l’unité.
            Selon votre activité, voici ce que nous vous proposons.
          </p>

          <ul className="aud-list">
            {targets.map(([who, what]) => (
              <li key={who}><strong>{who}</strong> : {what}</li>
            ))}
            <li><strong>Minimum de commande</strong> exigé pour chaque produit, selon le conditionnement.</li>
          </ul>

          <div className="aud-actions">
            <a href="#catalogue" className="hm-btn hm-btn-primary">
              Choisir mes produits
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </a>
            <p className="aud-note">Enlèvement et transport à la charge de l’acheteur.</p>
          </div>
        </div>

        <div className="aud-photo">
          <Image
            src="/massassi/hero-home.jpg"
            alt="Une commerçante au milieu de régimes de bananes plantain sur un marché"
            fill
            sizes="(min-width: 900px) 50vw, 100vw"
          />
        </div>
      </div>

      <style>{`
        .aud-grid { display: grid; gap: 32px; align-items: center; }
        .aud-text { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
        .aud-text .m-eyebrow { margin: 0; }
        
        .aud-intro { margin: 0; font-size: var(--m-fs-body); line-height: 1.6; color: var(--m-ink-2); max-width: none; }
        .aud-list { margin: 0; padding-left: 20px; list-style: disc; display: grid; gap: 12px; max-width: none; font-size: 15px; line-height: 1.55; color: var(--m-ink-2); }
        .aud-list li::marker { color: var(--m-green); }
        .aud-list strong { font-weight: 600; color: var(--m-ink); }
        .aud-actions { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; margin-top: 8px; }
        .aud-note { margin: 0; font-size: 13px; line-height: 1.5; color: var(--m-ink-2); }
        .aud-photo { position: relative; aspect-ratio: 4 / 3; border-radius: 12px; overflow: hidden; background: var(--m-soft); }
        .aud-photo img { object-fit: cover; }
        @media (min-width: 900px) {
          .aud-grid { grid-template-columns: minmax(0, 52fr) minmax(0, 48fr); gap: 24px; }
          .aud-photo { aspect-ratio: auto; min-height: 520px; align-self: stretch; }
        }
        @media (max-width: 639px) { .aud-actions .hm-btn { width: 100%; } }
      `}</style>
    </section>
  );
}
