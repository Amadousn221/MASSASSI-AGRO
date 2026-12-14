import Image from 'next/image';
import Link from 'next/link';

export function HeroSlider() {
  return (
    <section className="massassi-hero m-on-dark" aria-labelledby="hero-title">
      <Image
        src="/massassi/hero-home.jpg"
        alt="Une commerçante souriante au milieu de régimes de bananes plantain sur un marché"
        fill
        priority
        sizes="100vw"
        className="massassi-hero-bg"
      />
      <div className="massassi-hero-overlay" aria-hidden="true" />

      <div className="massassi-hero-inner container-main">
        <div className="massassi-hero-text">
          <p className="massassi-hero-eyebrow m-rise">Grossiste en fruits et légumes au Sénégal</p>
          <h1 id="hero-title" className="massassi-hero-title m-rise-2">
            Fruits et légumes en gros, au prix du sac et du carton
          </h1>
          <p className="massassi-hero-lead m-rise-2">
            Grossistes, détaillants, restaurants et hôtels : choisissez vos produits et vos
            quantités, recevez un devis en FCFA, puis enlevez la marchandise.
          </p>
          <div className="massassi-hero-actions m-rise-3">
            <a href="#devis" className="m-btn m-btn-light massassi-hero-cta">
              Demander un devis
            </a>
            <Link href="/shop" className="massassi-hero-link">
              Voir le catalogue
            </Link>
          </div>
          <p className="massassi-hero-note m-rise-3">
            Vente réservée aux professionnels. Prix confirmés sur devis selon la disponibilité.
          </p>
        </div>
      </div>

      <style>{`
        .massassi-hero {
          position: relative;
          width: 100%;
          min-height: 600px;
          display: flex;
          align-items: center;
          overflow: hidden;
          background: var(--m-green-deep);
          color: #fff;
        }
        .massassi-hero-bg { object-fit: cover; object-position: 70% center; }
        .massassi-hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(14,52,22,0.86) 0%, rgba(14,52,22,0.62) 42%, rgba(14,52,22,0.08) 75%, rgba(14,52,22,0) 100%);
        }
        .massassi-hero-inner { position: relative; z-index: 1; width: 100%; padding-block: 56px; }
        .massassi-hero-text { max-width: 600px; }
        .massassi-hero-eyebrow { margin: 0 0 14px; font-size: var(--m-fs-eyebrow); font-weight: 600; color: var(--m-green-accent); }
        .massassi-hero-title {
          margin: 0 0 18px;
          font-size: clamp(36px, 4.4vw, 60px);
          letter-spacing: -0.02em;
          font-weight: 600;
          line-height: 1.06;
          color: #fff;
          text-wrap: balance;
        }
        .massassi-hero-lead { margin: 0 0 32px; font-size: 18px; line-height: 1.65; color: rgba(255,255,255,0.92); max-width: 56ch; }
        .massassi-hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 28px; margin-bottom: 24px; }
        .massassi-hero-cta { height: 40px; padding: 0 18px; }
        .massassi-hero-link { font-size: 15px; font-weight: 500; color: #fff; text-decoration: underline; text-decoration-color: rgba(255,255,255,0.5); text-underline-offset: 5px; transition: text-decoration-color 150ms var(--m-ease); }
        .massassi-hero-link:hover { text-decoration-color: #fff; }
        .massassi-hero-link:focus-visible { outline: 2px solid #fff; outline-offset: 4px; border-radius: 2px; }
        .massassi-hero-note { margin: 0; font-size: var(--m-fs-small); color: rgba(255,255,255,0.85); }

        @media (max-width: 900px) {
          .massassi-hero { min-height: 500px; }
          .massassi-hero-bg { object-position: 75% center; }
          .massassi-hero-overlay { background: rgba(14,52,22,0.8); }
          .massassi-hero-inner { padding-block: 40px; }
          .massassi-hero-actions .m-btn { flex: 0 0 auto; width: auto; height: 44px; }
        }
      `}</style>
    </section>
  );
}
