import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

/* Offre par type d'acheteur, selon les besoins de chaque activité. */
const targets = [
  ['Grossistes et revendeurs', 'des fruits et légumes pour renouveler votre stock et répondre aux demandes de vos clients.'],
  ['Restaurants', 'des fruits, légumes et huiles pour préparer vos plats et couvrir les besoins de chaque service.'],
  ['Hôtels', 'approvisionnement régulier en fruits, légumes et huiles pour les cuisines et les buffets, avec une fréquence à préciser.'],
] as const;

export function AudienceSection() {
  return (
    <section className="aud hm m-section m-white" aria-labelledby="aud-title">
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
            <li><strong>Montant minimum d’achat</strong> pour passer commande, par conditionnement entier.</li>
          </ul>

          <div className="aud-actions">
            <a href="#catalogue" className="hm-btn hm-btn-primary">
              Choisir mes produits
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="aud-photo">
          <Image
            src="/massassi/schema-distribution.jpg"
            alt="Camion chargé de fruits et légumes au marché de gros"
            fill
            sizes="(min-width: 900px) 50vw, 100vw"
          />
        </div>
      </div>

      <style>{`
        .aud-grid { display: grid; gap: 32px; align-items: center; }
        .aud-text { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
        .aud-text .m-eyebrow { margin: 0; }
     .aud-text .m-h2 { max-width: none; width: 100%; }
        
        .aud-intro { margin: 0; font-size: var(--m-fs-body); line-height: 1.6; color: var(--m-ink-2); max-width: none; }
        .aud-list { margin: 0; padding-left: 20px; list-style: disc; display: grid; gap: 12px; max-width: none; font-size: 15px; line-height: 1.55; color: var(--m-ink-2); }
        .aud-list li::marker { color: var(--m-green); }
        .aud-list strong { font-weight: 600; color: var(--m-ink); }
        .aud-actions { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; margin-top: 8px; }
        .aud-note { margin: 0; font-size: 13px; line-height: 1.5; color: var(--m-ink-2); }
        .aud-photo { position: relative; aspect-ratio: 4 / 3; border-radius: 12px; overflow: hidden; background: #fff; }
        .aud-photo img { object-fit: contain; transform: scale(1.06); }
        @media (min-width: 900px) {
          .aud-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; align-items: stretch; }
          .aud-photo { aspect-ratio: auto; min-height: 550px; align-self: stretch; }
        }
        @media (max-width: 639px) { .aud-actions .hm-btn { width: 100%; } }
      @media (min-width: 900px) {
  .aud-grid {
    align-items: center !important;
  }

  .aud-photo {
    align-self: center !important;
    min-height: 0 !important;
    aspect-ratio: 16 / 9 !important;
    width: 100%;
    background: #fff;
    overflow: visible;
  }

  .aud-photo img {
    object-fit: contain !important;
    object-position: center !important;
    transform: translateY(-10%) !important;
  }
}
@media (min-width: 900px) {
  .aud-grid {
    align-items: stretch !important;
  }

  .aud-photo {
    align-self: stretch !important;
    aspect-ratio: auto !important;
    min-height: 0 !important;
    height: auto !important;
    background: #fff;
  }

  .aud-photo img {
    width: 100% !important;
    height: 100% !important;
    object-fit: contain !important;
    object-position: center !important;
    transform: none !important;
  }
}
`}</style>
    </section>
  );
}
