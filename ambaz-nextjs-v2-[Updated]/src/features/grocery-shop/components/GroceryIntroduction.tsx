import Image from 'next/image';
import Link from 'next/link';

// Adaptation of Ambaz Nutrition About image-with-text (nab-hero-grid).
// The approved local hero photo is a provisional crop, not a new field photograph.
export function GroceryIntroduction({ showLocalPhoto = false }: { showLocalPhoto?: boolean }) {
  return (
    <section className="massassi-intro" aria-labelledby="massassi-intro-title">
      <div className="container-main massassi-intro-grid">
        <div className="massassi-intro-copy">
          <p className="massassi-intro-eyebrow">MASSASSI-AGRO</p>
          <h2 id="massassi-intro-title">Simplifier vos achats de produits agricoles.</h2>
          <p>Que vous achetiez en gros, approvisionniez un marché ou teniez un commerce de quartier, MASSASSI-AGRO se construit autour de vos besoins.</p>
          <p>Notre modèle vise à regrouper les demandes, organiser les achats auprès des fournisseurs et préparer des livraisons par secteur à Dakar. Vous pouvez ainsi préparer vos quantités et convenir des conditions avant de vous engager.</p>
          <Link href="/grocery/about" className="massassi-intro-cta">
            Découvrir MASSASSI-AGRO
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13.1717 12.0007L8.22192 7.05093L9.63614 5.63672L16.0001 12.0007L9.63614 18.3646L8.22192 16.9504L13.1717 12.0007Z" /></svg>
          </Link>
        </div>
        {showLocalPhoto && <div className="massassi-intro-media">
          <Image src="/massassi/heroHomeM.jpg" alt="Régimes de bananes sur un marché agricole" fill style={{ objectFit: 'cover', objectPosition: '72% center' }} sizes="(min-width: 992px) 46vw, 100vw" />
        </div>}
      </div>
      <style>{`
        .massassi-intro-grid { display: grid; grid-template-columns: 1fr; gap: 28px; align-items: center; }
        .massassi-intro-copy { max-width: 650px; min-width: 0; }
        .massassi-intro-eyebrow { font-size: 13px; font-weight: 600; letter-spacing: .08em; color: #206b49; margin: 0 0 12px; }
        .massassi-intro-copy h2 { font-size: clamp(28px, 3vw, 44px); font-weight: 700; line-height: 1.17; letter-spacing: -.025em; color: #222; margin: 0 0 24px; }
        .massassi-intro-copy > p:not(.massassi-intro-eyebrow) { font-size: 16px; line-height: 1.75; color: #565d57; margin: 0 0 16px; }
        .massassi-intro-cta { display: inline-flex; align-items: center; gap: 9px; background: #206b49; color: white; font-size: 14px; font-weight: 600; padding: 14px 25px; border-radius: 40px; text-decoration: none; margin-top: 10px; }
        .massassi-intro-cta:hover { background: #174d36; }
        .massassi-intro-media { position: relative; width: 100%; height: clamp(240px, 60vw, 450px); overflow: hidden; background: #e8eee7; border-radius: 6px; }
        @media (min-width: 992px) {
          .massassi-intro-grid:has(.massassi-intro-media) { grid-template-columns: 1fr 1fr; gap: clamp(40px, 5vw, 72px); }
          .massassi-intro-media { height: 460px; }
        }
      `}</style>
    </section>
  );
}
