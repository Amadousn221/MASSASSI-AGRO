import Image from 'next/image';
import Link from 'next/link';

// Adaptation of Ambaz Nutrition About image-with-text (nab-hero-grid).
// Local review only: the photo remains provisional pending a distinct, cleared visual.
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
        {showLocalPhoto && <div className="massassi-intro-visual">
          <div className="massassi-intro-media">
            <Image src="/massassi/heroHomeM.jpg" alt="Commerçante entourée de régimes de bananes sur un marché agricole" fill style={{ objectFit: 'cover', objectPosition: '70% center' }} sizes="(min-width: 992px) 46vw, 100vw" />
          </div>
          <div className="massassi-intro-note">
            <span className="massassi-intro-note-icon" aria-hidden="true">
              <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7h18l-2 13H5L3 7Z"/><path d="m8 7 4-5 4 5M9 11v5m6-5v5"/></svg>
            </span>
            <div>
              <span className="massassi-intro-note-kicker">Notre approche</span>
              <strong>Des achats regroupés, par secteur.</strong>
              <span className="massassi-intro-note-description">Fournisseurs · Grossistes · Détaillants</span>
            </div>
          </div>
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
        .massassi-intro-visual { position: relative; min-width: 0; padding: 0 0 25px 12px; isolation: isolate; }
        .massassi-intro-visual::before { content: ''; position: absolute; inset: 20px 18px 8px 0; background: #eef3e9; border-radius: 10px; z-index: -1; }
        .massassi-intro-media { position: relative; width: 100%; height: clamp(280px, 70vw, 450px); overflow: hidden; background: #e8eee7; border-radius: 10px; }
        .massassi-intro-note { position: relative; margin: -50px 12px 0 auto; width: fit-content; max-width: calc(100% - 20px); display: flex; align-items: center; gap: 13px; padding: 16px 20px; background: #fff; border: 1px solid #e4e9df; box-shadow: 0 8px 30px #172c1c12; border-radius: 8px; }
        .massassi-intro-note-icon { display: grid; place-items: center; flex: 0 0 48px; height: 48px; border-radius: 50%; background: #e8f1e8; color: #206b49; }
        .massassi-intro-note-kicker { display: block; font-size: 11px; font-weight: 600; color: #206b49; letter-spacing: .06em; text-transform: uppercase; margin-bottom: 4px; }
        .massassi-intro-note strong { display: block; font-size: 15px; line-height: 1.35; color: #202420; }
        .massassi-intro-note-description { display: block; font-size: 12px; color: #565d57; margin-top: 5px; }
        @media (max-width: 420px) {
          .massassi-intro-note { padding: 12px; gap: 9px; margin-right: 5px; }
          .massassi-intro-note-icon { flex-basis: 38px; height: 38px; }
          .massassi-intro-note strong { font-size: 14px; }
        }
        @media (min-width: 992px) {
          .massassi-intro-grid:has(.massassi-intro-visual) { grid-template-columns: 1fr 1fr; gap: clamp(40px, 5vw, 72px); }
          .massassi-intro-visual { padding: 0 0 28px 28px; }
          .massassi-intro-visual::before { inset: 30px 28px 10px 0; }
          .massassi-intro-media { height: 460px; }
          .massassi-intro-note { margin-right: 20px; margin-top: -58px; padding: 19px 24px; }
        }
      `}</style>
    </section>
  );
}
