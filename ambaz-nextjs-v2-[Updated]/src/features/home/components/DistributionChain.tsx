'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const clients = [
  { key: 'wholesaler', label: 'Grossistes et revendeurs', y: 50 },
  { key: 'retailer', label: 'Détaillants et commerçants', y: 150 },
  { key: 'restaurant', label: 'Restaurants', y: 250 },
  { key: 'hotel', label: 'Hôtels', y: 350 },
] as const;

type Key = 'supplier' | 'hub' | (typeof clients)[number]['key'];

/* Éléments et segments mis en évidence selon l'élément survolé, focalisé ou touché */
function activeSet(hot: Key | null): Set<string> {
  if (!hot || hot === 'hub') return new Set(['supplier', 'hub', ...clients.map((c) => c.key)]);
  if (hot === 'supplier') return new Set(['supplier', 'hub']);
  return new Set(['supplier', 'hub', hot]);
}

export function DistributionChain() {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hot, setHot] = useState<Key | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    setArmed(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const on = activeSet(hot);
  const dim = (k: string) => (hot && !on.has(k) ? ' is-dim' : '');
  const lit = (k: string) => (hot && on.has(k) && hot !== 'hub' ? ' is-lit' : '');
  /* Interaction identique souris, clavier et toucher */
  const hp = (k: Key) => ({
    tabIndex: 0,
    onMouseEnter: () => setHot(k),
    onMouseLeave: () => setHot(null),
    onFocus: () => setHot(k),
    onBlur: () => setHot(null),
    onClick: () => setHot((h) => (h === k ? null : k)),
  });

  return (
    <section className="chain m-section m-soft" aria-labelledby="chain-title">
      <div className="chain-inner container-main">
        <div className="chain-text">
          <p className="m-eyebrow">Notre rôle</p>
          <h2 id="chain-title" className="m-h2">
            Nous achetons aux fournisseurs, vous enlevez la marchandise
          </h2>
          <p className="m-lead chain-lead">
            MASSASSI-AGRO consulte ses fournisseurs pour chaque demande, confirme prix et
            quantités sur le devis, puis vous indique le lieu d&apos;enlèvement. Nous ne produisons
            pas et ne livrons pas.
          </p>
          <Link href="/pages/about" className="m-link">
            Qui sommes-nous ?
          </Link>
        </div>

        <div
          ref={ref}
          className={`chain-diagram${armed ? ' is-armed' : ''}${visible ? ' is-in' : ''}`}
          role="group"
          aria-label="Chaîne d'approvisionnement : réseau de fournisseurs, MASSASSI-AGRO, clients professionnels. Survolez ou touchez un élément pour suivre son parcours."
        >
          <svg className="chain-lines" viewBox="0 0 640 400" aria-hidden="true" focusable="false">
            <defs>
              <marker id="chain-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M1 1l5 3-5 3" fill="none" stroke="#2f6b2f" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </marker>
            </defs>
            <path className={`chain-path${dim('supplier')}${lit('supplier')}`} pathLength={1} d="M120 200 H198" markerEnd="url(#chain-arrow)" />
            {clients.map((c) => (
              <path
                key={c.key}
                className={`chain-path chain-path-late${dim(c.key)}${lit(c.key)}`}
                pathLength={1}
                d={`M322 200 C 384 200, 380 ${c.y}, 440 ${c.y}`}
                markerEnd="url(#chain-arrow)"
              />
            ))}
          </svg>

          <div className={`chain-node chain-supplier${dim('supplier')}`} style={{ left: `${(84 / 640) * 100}%` }} {...hp('supplier')}>
            <span className="chain-circle chain-circle-outline" aria-hidden="true" />
            <span className="chain-label"><strong>Réseau de fournisseurs</strong></span>
          </div>

          <div className={`chain-node chain-hub${dim('hub')}`} style={{ left: `${(260 / 640) * 100}%` }} {...hp('hub')}>
            <span className="chain-circle chain-circle-solid" aria-hidden="true">M</span>
            <span className="chain-label">
              <strong>MASSASSI-AGRO</strong>
              <span>Distributeur en gros</span>
            </span>
          </div>

          <ul className="chain-clients" aria-label="Clients professionnels">
            {clients.map((c) => (
              <li
                key={c.key}
                className={`chain-node chain-client${dim(c.key)}`}
                style={{ top: `${(c.y / 400) * 100}%` }}
                {...hp(c.key)}
              >
                <span className="chain-circle chain-circle-outline" aria-hidden="true" />
                <span className="chain-label"><strong>{c.label}</strong></span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <style>{`
        .chain-inner { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 64px; align-items: center; }
        .chain-lead { margin-block: 16px 24px; }

        /* Schéma desktop : repère 640 × 400 */
        .chain-diagram { position: relative; width: 100%; max-width: 640px; justify-self: end; aspect-ratio: 640 / 400; }
        .chain-lines { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
        .chain-path {
          fill: none;
          stroke: #a9c7a0;
          stroke-width: 1.5;
          stroke-dasharray: 1;
          stroke-dashoffset: 0;
          transition: stroke 200ms var(--m-ease), stroke-width 200ms var(--m-ease), opacity 200ms var(--m-ease);
        }
        .chain-path.is-lit { stroke: var(--m-green); stroke-width: 2.25; }
        .chain-path.is-dim { opacity: 0.22; }
        .chain-node { position: absolute; margin: 0; list-style: none; outline: none; cursor: pointer; transition: opacity 200ms var(--m-ease); }
        .chain-node.is-dim { opacity: 0.38; }
        .chain-clients { display: contents; margin: 0; padding: 0; }
        .chain-supplier, .chain-hub { top: 50%; display: flex; flex-direction: column; align-items: center; text-align: center; }
        .chain-supplier { width: 160px; transform: translate(-50%, -10px); }
        .chain-hub { width: 280px; transform: translate(-50%, -48px); }
        .chain-client { left: calc(442 / 640 * 100%); width: calc(100% - 442 / 640 * 100%); display: flex; align-items: center; gap: 12px; transform: translateY(-50%); }
        .chain-circle { flex: none; display: grid; place-items: center; border-radius: 50%; background: #fff; transition: box-shadow 200ms var(--m-ease), background-color 200ms var(--m-ease), color 200ms var(--m-ease); }
        .chain-circle-outline { width: var(--d, 16px); height: var(--d, 16px); border: 2px solid var(--m-green); color: var(--m-green); }
        .chain-circle-solid { width: 96px; height: 96px; background: var(--m-green); color: #fff; font-size: 36px; font-weight: 600; line-height: 1; }
        .chain-supplier { --d: 20px; }
        .chain-node:hover .chain-circle-outline, .chain-node:focus-visible .chain-circle-outline { background: var(--m-green); color: #fff; }
        .chain-node:focus-visible .chain-circle { box-shadow: 0 0 0 3px #fff, 0 0 0 5px var(--m-ink); }
        .chain-label { display: flex; flex-direction: column; gap: 2px; font-size: 15px; line-height: 1.35; color: var(--m-ink); }
        .chain-label strong { font-weight: 600; }
        .chain-label span { font-size: var(--m-fs-small); }
        .chain-supplier .chain-label, .chain-hub .chain-label { margin-top: 12px; }

        /* Les lignes se dessinent une fois à l'arrivée ; les éléments restent visibles */
        .chain-diagram.is-armed .chain-path { stroke-dashoffset: 1; }
        .chain-diagram.is-armed.is-in .chain-path { stroke-dashoffset: 0; transition: stroke-dashoffset 700ms ease-out 150ms, stroke 200ms var(--m-ease), stroke-width 200ms var(--m-ease), opacity 200ms var(--m-ease); }
        .chain-diagram.is-armed.is-in .chain-path-late { transition-delay: 600ms, 0s, 0s, 0s; }

        @media (max-width: 1023px) {
          .chain-inner { grid-template-columns: 1fr; gap: 36px; }
          .chain-diagram { justify-self: start; }
        }

        /* Mobile : parcours vertical */
        @media (max-width: 639px) {
          .chain-diagram { aspect-ratio: auto; display: flex; flex-direction: column; gap: 28px; padding-block: 4px; }
          .chain-diagram::before { content: ''; position: absolute; left: 31px; top: 32px; bottom: 32px; width: 1.5px; background: #a9c7a0; }
          .chain-lines { display: none; }
          .chain-clients { display: flex; flex-direction: column; gap: 28px; margin: 0; padding: 0; }
          .chain-node, .chain-supplier, .chain-hub, .chain-client { position: relative; top: auto; left: auto !important; width: auto; transform: none; flex-direction: row; align-items: center; text-align: left; gap: 16px; }
          .chain-supplier, .chain-hub { display: flex; }
          .chain-supplier { --d: 20px; }
          .chain-circle-outline { margin-left: calc((64px - var(--d, 16px)) / 2); }
          .chain-circle-solid { width: 64px; height: 64px; font-size: 26px; }
          .chain-supplier .chain-label, .chain-hub .chain-label { margin-top: 0; }
          .chain-client { gap: 20px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .chain-path, .chain-node, .chain-circle { transition: none !important; }
        }
      `}</style>
    </section>
  );
}
