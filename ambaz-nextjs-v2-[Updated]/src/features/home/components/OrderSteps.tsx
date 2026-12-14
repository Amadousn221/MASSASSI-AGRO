'use client';

import { useEffect, useRef, useState } from 'react';

const steps = [
  {
    n: '01',
    title: 'Envoyez votre liste',
    text: 'Produits, conditionnements et quantités, depuis le catalogue ou le formulaire en bas de page. Plusieurs produits par demande.',
  },
  {
    n: '02',
    title: 'Recevez le devis',
    text: 'Nous vérifions la disponibilité chez nos fournisseurs, puis confirmons par écrit prix, conditionnements et quantités.',
  },
  {
    n: '03',
    title: 'Validez et payez',
    text: 'Paiement intégral ou acompte, selon les conditions écrites sur le devis. Nous lançons ensuite l’approvisionnement.',
  },
  {
    n: '04',
    title: 'Enlevez la marchandise',
    text: 'Au lieu et selon les modalités indiqués. L’enlèvement et le transport sont organisés et payés par l’acheteur.',
  },
];

const STEP_MS = 6000;

export function OrderSteps() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false);

  const ref = useRef<HTMLElement>(null);

  /* Avance automatique quand la section arrive à l'écran, sauf si l'utilisateur a choisi une étape ou réduit les animations */
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setActive(0); setAuto(true); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % steps.length), STEP_MS);
    return () => clearTimeout(t);
  }, [auto, active]);

  const choose = (i: number) => {
    setAuto(false);
    setActive(i);
  };

  return (
    <section ref={ref} className="ord m-section m-white" aria-labelledby="ord-title">
      <div className="container-main">
        <div className="ord-head">
          <div>
            <p className="m-eyebrow">Comment commander</p>
            <h2 id="ord-title" className="m-h2 ord-title">
              De votre demande à l&apos;enlèvement, en quatre étapes
            </h2>
          </div>
          <div className="ord-side">
            <p className="m-lead ord-desc">
              Vous ne payez rien avant d&apos;avoir reçu le devis écrit.
            </p>
            <a href="#devis" className="m-btn m-btn-auto">
              Demander un devis
            </a>
          </div>
        </div>

        <ol className="ord-steps">
          {steps.map(({ n, title, text }, i) => {
            const state = i < active ? 'done' : i === active ? 'active' : 'todo';
            return (
              <li key={n} className={`ord-step is-${state}${auto && i === active ? ' is-auto' : ''}`}>
                <button
                  type="button"
                  className="ord-trigger"
                  aria-expanded={i === active}
                  aria-controls={`ord-panel-${i}`}
                  id={`ord-tab-${i}`}
                  onClick={() => choose(i)}
                >
                  <span className="ord-track" aria-hidden="true"><span className="ord-fill" /></span>
                  <span className="ord-num" aria-hidden="true">{n}</span>
                  <span className="ord-step-title">
                                        <span className="ord-step-name">{title}</span>
                  </span>
                </button>
                <div
                  id={`ord-panel-${i}`}
                  role="region"
                  aria-labelledby={`ord-tab-${i}`}
                  className="ord-panel"
                  hidden={i !== active}
                >
                  <p>{text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <style>{`
        .ord {
          --ord-green: #2f6b2f;
          --ord-ink: #1a1a1a;
          --ord-track: #dbe6d6;
          color: var(--ord-ink);
        }
        .ord-head {
          display: grid;
          grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
          gap: 64px;
          align-items: end;
          padding-bottom: 36px;
        }
        .ord-title { margin-top: 12px; max-width: 560px; }
        .ord-side { display: flex; flex-direction: column; align-items: flex-start; gap: 20px; }
        .ord-desc { margin: 0; }

        .ord-steps { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0 24px; margin: 0; padding: 0; list-style: none; align-items: start; }
        .ord-step { min-width: 0; }

        .ord-trigger {
          position: relative;
          display: block;
          width: 100%;
          padding: 28px 0 20px;
          border: 0;
          background: none;
          text-align: left;
          font: inherit;
          color: inherit;
          cursor: pointer;
        }
        .ord-trigger:focus-visible { outline: 3px solid var(--ord-ink); outline-offset: 2px; }

        /* Piste + remplissage : montre l'avancement */
        .ord-track { position: absolute; top: 0; left: 0; right: 0; height: 3px; background: var(--ord-track); overflow: hidden; }
        .ord-fill { display: block; height: 100%; width: 0; background: var(--ord-green); }
        .is-done .ord-fill { width: 100%; }
        .is-active .ord-fill { width: 100%; }
        .is-active.is-auto .ord-fill { width: 0; animation: ordFill ${STEP_MS}ms linear forwards; }
        @keyframes ordFill { to { width: 100%; } }

        .ord-num {
          display: block;
          margin-bottom: 14px;
          font-size: 36px;
          font-weight: 500;
          line-height: 1;
          font-variant-numeric: tabular-nums;
          color: var(--ord-green);
        }
                .ord-step-title { display: flex; align-items: center; gap: 12px; color: var(--ord-ink); }
        .ord-step-title svg { flex: none; }
        .ord-step-name { font-size: 18px; font-weight: 600; line-height: 1.3; }
                        .ord-trigger:hover .ord-step-name { text-decoration: underline; text-underline-offset: 4px; }

        .ord-panel p { margin: 0; padding-right: 8px; font-size: 15px; line-height: 1.65; animation: ordIn 300ms ease both; }
        @keyframes ordIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

        /* Tablette : 2 × 2 */
        @media (max-width: 1023px) {
          .ord-head { grid-template-columns: 1fr; gap: 24px; padding-bottom: 32px; }
          .ord-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 32px; }
        }

        /* Mobile : liste verticale, le détail s'ouvre sous l'étape choisie */
        @media (max-width: 599px) {
          .ord-side { align-self: stretch; }
          .ord-steps { grid-template-columns: 1fr; gap: 0; }
          .ord-trigger { display: flex; align-items: center; gap: 16px; padding: 20px 0; }
          .ord-num { margin: 0; font-size: 28px; min-width: 40px; }
          .ord-panel p { padding: 0 0 20px 56px; }
          .ord-step { border-bottom: 1px solid var(--ord-track); }
          .ord-track { top: 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          .is-active.is-auto .ord-fill { animation: none; width: 100%; }
          .ord-panel p { animation: none; }
        }
      `}</style>
    </section>
  );
}
