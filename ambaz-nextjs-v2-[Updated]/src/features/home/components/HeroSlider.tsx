import Image from 'next/image';

export function HeroSlider() {
  return (
    <section className="massassi-hero m-on-dark" aria-labelledby="hero-title">
      <Image
        src="/massassi/editorial/supplier-at-work.webp"
        alt="Un professionnel prépare des tomates sur un marché de gros"
        fill
        priority
        sizes="100vw"
        className="massassi-hero-bg"
      />
      <div className="massassi-hero-overlay" aria-hidden="true" />

      <div className="massassi-hero-inner container-main">
        <div className="massassi-hero-text">
          <h1 id="hero-title" className="massassi-hero-title m-rise-2">
            Grossiste fruits et légumes<br />pour les professionnels
          </h1>
          <div className="massassi-hero-actions m-rise-3">
        <a href="/pages/about" className="m-btn m-btn-light massassi-hero-cta">
          En savoir plus
        </a>
      </div>
        </div>
      </div>

      <style>{`
        .massassi-hero {
          position: relative;
          width: 100%;
          min-height: 520px;
          display: flex;
          align-items: center;
          overflow: hidden;
          background: var(--m-green-deep);
          color: #fff;
        }
        .massassi-hero-bg { object-fit: cover; object-position: center center; }
        .massassi-hero-overlay {
          position: absolute;
          inset: 0;
          background: rgba(10, 35, 18, 0.38);
        }
        .massassi-hero-inner { position: relative; z-index: 1; width: 100%; padding-block: 56px; display: flex; justify-content: center; text-align: center; }
        .massassi-hero-text { max-width: 760px; }
        .massassi-hero-eyebrow { margin: 0 0 14px; font-size: var(--m-fs-eyebrow); font-weight: 600; color: var(--m-green-accent); }
        .massassi-hero-title {
          margin: 0 0 18px;
          font-size: clamp(32px, 4.2vw, 52px);
          letter-spacing: -0.02em;
          font-weight: 600;
          line-height: 1.18;
          color: #fff;
          text-wrap: balance;
        }
        .massassi-hero-lead { margin: 0 0 32px; font-size: 18px; line-height: 1.65; color: rgba(255,255,255,0.92); max-width: 56ch; }
        .massassi-hero-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px 28px; margin-bottom: 0; }
        .massassi-hero-cta { height: 44px; padding: 0 26px; text-transform: uppercase; font-size: 13px; letter-spacing: .03em; background: #8cbda9; color: #fff; border: 0; }
        .massassi-hero-link { font-size: 15px; font-weight: 500; color: #fff; text-decoration: underline; text-decoration-color: rgba(255,255,255,0.5); text-underline-offset: 5px; transition: text-decoration-color 150ms var(--m-ease); }
        .massassi-hero-link:hover { text-decoration-color: #fff; }
        .massassi-hero-link:focus-visible { outline: 2px solid #fff; outline-offset: 4px; border-radius: 2px; }
        .massassi-hero-note { margin: 0; font-size: var(--m-fs-small); color: rgba(255,255,255,0.85); }

        @media (max-width: 900px) {
          .massassi-hero { min-height: 464px; }
          .massassi-hero-bg { object-position: 75% center; }
          .massassi-hero-overlay { background: rgba(10,35,18,0.45); }
          .massassi-hero-inner { padding-block: 40px; }
          .massassi-hero-actions .m-btn { flex: 0 0 auto; width: auto; height: 44px; }
        }
      `}</style>
    </section>
  );
}
