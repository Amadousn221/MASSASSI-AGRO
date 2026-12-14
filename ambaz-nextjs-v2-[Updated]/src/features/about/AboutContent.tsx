'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Target, Eye } from 'lucide-react';

/* ───────── Données ───────── */

const reasons = [
  { t: 'Une connaissance du marché', d: 'Notre connaissance des circuits d’approvisionnement nous permet de rechercher les produits et les opportunités correspondant aux besoins exprimés par nos clients.', img: '/massassi/products/oranges-carton.webp', alt: 'Cartons d’oranges' },
  { t: 'Une offre adaptée aux professionnels', d: 'Nous orientons nos propositions en fonction des volumes recherchés, des conditionnements disponibles et des spécificités de chaque activité.', img: '/massassi/products/oignons-sac-25kg.webp', alt: 'Sacs d’oignons' },
  { t: 'Des achats simplifiés', d: 'Les professionnels peuvent regrouper plusieurs besoins en produits agricoles dans une même demande, afin de simplifier leurs démarches d’approvisionnement.', img: '/massassi/products/pommes-de-terre-sac-25kg.webp', alt: 'Sacs de pommes de terre' },
  { t: 'Une attention portée à la qualité', d: 'Nous prenons en compte les caractéristiques des produits et les exigences exprimées par nos clients lors de la recherche auprès de nos fournisseurs.', img: '/massassi/products/pommes-carton.webp', alt: 'Cartons de pommes' },
  { t: 'Des conditions commerciales transparentes', d: 'Les prix, les disponibilités, les quantités et les modalités de paiement sont précisés dans la proposition commerciale avant la confirmation de la commande.', img: '/massassi/products/poivrons-caisse.webp', alt: 'Caisses de poivrons' },
  { t: 'Une approche digitale', d: 'Nous utilisons les outils numériques pour faciliter la consultation de notre offre, la transmission des demandes et les échanges avec les professionnels.', img: '/massassi/products/carottes-sac.webp', alt: 'Sacs de carottes' },
];

const axes = [
  { n: '01', t: 'Structurer notre réseau', d: 'Développer les relations commerciales avec les fournisseurs et identifier les opportunités d’approvisionnement.' },
  { n: '02', t: 'Accompagner les professionnels', d: 'Comprendre les besoins des acheteurs et proposer des solutions adaptées à leurs activités.' },
  { n: '03', t: 'Digitaliser les échanges', d: 'Simplifier la consultation des produits, les demandes d’achat et la coordination commerciale grâce aux outils numériques.' },
  { n: '04', t: 'Développer notre présence', d: 'Étendre progressivement notre réseau commercial et nos possibilités d’approvisionnement au Sénégal.' },
];

/* ───────── Illustrations Mission / Vision (SVG sobres) ───────── */

function VisionArt() {
  const left = [50, 110, 170];
  const right = [50, 110, 170];
  return (
    <svg viewBox="0 0 360 220" className="ab-art" role="img" aria-label="Un réseau reliant progressivement fournisseurs et acheteurs">
      <g stroke="#a9c7a0" strokeWidth="1.25" fill="none">
        {left.flatMap((y1) => right.map((y2) => <path key={`${y1}-${y2}`} d={`M80 ${y1} C 150 ${y1}, 210 ${y2}, 280 ${y2}`} />))}
      </g>
      <g stroke="#2f6b2f" strokeWidth="1.75" fill="none">
        <path d="M80 110 C 150 110, 210 50, 280 50" />
        <path d="M80 50 C 150 50, 210 110, 280 110" />
        <path d="M80 170 C 150 170, 210 170, 280 170" />
      </g>
      <g fill="#fff" stroke="#2f6b2f" strokeWidth="1.5">
        {left.map((y) => <circle key={`l${y}`} cx="80" cy={y} r="9" />)}
        {right.map((y) => <circle key={`r${y}`} cx="280" cy={y} r="9" />)}
      </g>
      <g fill="#1a1a1a" fontSize="13" fontWeight="600" textAnchor="middle">
        <text x="80" y="208">Fournisseurs</text><text x="280" y="208">Acheteurs</text>
      </g>
    </svg>
  );
}

/* ───────── Page ───────── */

export function AboutContent() {
  const [reason, setReason] = useState(0);
  const [axis, setAxis] = useState(0);

  return (
    <div className="ab">
      {/* 01 — Hero */}
      <section className="ab-hero m-white" aria-labelledby="ab-h1">
        <div className="ab-hero-text container-main">
          <div className="ab-hero-copy">
            <p className="m-eyebrow m-rise">Qui sommes-nous ?</p>
            <h1 id="ab-h1" className="ab-h1 m-rise m-rise-2">Un partenaire pour vos approvisionnements agricoles</h1>
            <p className="m-lead m-rise m-rise-2">
              MASSASSI-AGRO accompagne les professionnels dans leurs achats de produits agricoles en gros au Sénégal. En nous appuyant sur notre réseau de fournisseurs et notre connaissance du marché, nous facilitons l’accès aux produits, aux volumes et aux opportunités d’achat adaptés à chaque activité.
            </p>
            <p className="m-lead ab-hero-p2 m-rise m-rise-3">
              Notre ambition est de rendre l’approvisionnement professionnel plus simple, plus structuré et plus accessible.
            </p>
            <div className="m-rise m-rise-3">
              <Link href="/shop" className="m-btn m-btn-auto">Découvrir notre offre</Link>
            </div>
          </div>
        </div>
        <div className="ab-hero-photo" aria-hidden={false}>
          <Image src="/massassi/hero-home.jpg" alt="Récolte de bananes vertes, produit agricole du marché de gros" fill priority sizes="(max-width: 900px) 100vw, 55vw" style={{ objectFit: 'cover', objectPosition: '70% 50%' }} />
        </div>
      </section>

      {/* Mission et vision */}
      <section className="m-section m-white ab-mv" aria-labelledby="ab-mv-t">
        <div className="container-main ab-mv-grid">
          <div className="ab-mv-list">
            <h2 id="ab-mv-t" className="sr-only">Notre mission et notre vision</h2>
            <div className="ab-mv-item">
              <span className="ab-mv-i"><Target size={30} strokeWidth={1.5} aria-hidden={true} /></span>
              <div>
                <h3 className="m-h3">Notre mission</h3>
                <p>Faciliter l’accès des professionnels aux produits agricoles en gros en simplifiant la recherche, la sélection et l’organisation de leurs achats.</p>
                <p>Nous souhaitons permettre à chaque acheteur de trouver des solutions d’approvisionnement adaptées à son activité, à ses volumes et à ses exigences.</p>
              </div>
            </div>
            <div className="ab-mv-item">
              <span className="ab-mv-i"><Eye size={30} strokeWidth={1.5} aria-hidden={true} /></span>
              <div>
                <h3 className="m-h3">Notre vision</h3>
                <p>Devenir un acteur de référence de la distribution agricole au Sénégal, en contribuant au développement d’une chaîne d’approvisionnement plus structurée, transparente et connectée.</p>
                <p>À travers la digitalisation des échanges commerciaux, nous ambitionnons de rapprocher progressivement les fournisseurs et les acheteurs professionnels.</p>
              </div>
            </div>
          </div>
          <div className="ab-mv-art"><VisionArt /></div>
        </div>
      </section>

      {/* 05 — Pourquoi choisir */}
      <section className="m-section m-white ab-why" aria-labelledby="ab-why-t">
        <div className="container-main">
          <div className="ab-why-head">
            <p className="m-eyebrow">Nos atouts</p>
            <h2 id="ab-why-t" className="m-h2">Un partenaire qui comprend les besoins des professionnels</h2>
            <p className="m-lead">Nous proposons une approche adaptée aux réalités des achats professionnels, avec une attention particulière portée aux produits, aux volumes et aux conditions commerciales.</p>
          </div>
          <div className="ab-why-grid">
            <div className="ab-why-frame">
              <div className="ab-why-photo">
                {reasons.map((r, i) => (
                  <Image key={r.img} src={r.img} alt={r.alt} fill sizes="(max-width: 900px) 100vw, 45vw" className={`ab-why-img${i === reason ? ' is-on' : ''}`} style={{ objectFit: 'cover' }} />
                ))}
              </div>
            </div>
            <div className="ab-acc">
              {reasons.map((r, i) => {
                const open = reason === i;
                return (
                  <div key={r.t} className={`ab-acc-item${open ? ' is-open' : ''}`}>
                    <h3>
                      <button type="button" id={`ab-r-${i}`} aria-expanded={open} aria-controls={`ab-rp-${i}`} onClick={() => setReason(i)}>
                        <span>{r.t}</span>
                        <Plus size={20} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </h3>
                    <div id={`ab-rp-${i}`} role="region" aria-labelledby={`ab-r-${i}`} className="ab-acc-panel">
                      <div><p>{r.d}</p></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 07 — Perspective */}
      <section className="m-section m-soft ab-road" aria-labelledby="ab-road-t">
        <div className="container-main">
          <div className="ab-ch-head">
            <div>
              <p className="m-eyebrow">Notre perspective</p>
              <h2 id="ab-road-t" className="m-h2">Construire progressivement un réseau d’approvisionnement structuré</h2>
            </div>
            <p className="m-lead">Notre ambition est de développer un modèle de distribution agricole capable de répondre progressivement aux besoins de différents profils professionnels, tout en facilitant les échanges entre fournisseurs et acheteurs.</p>
          </div>
          <ol className="ab-axes" style={{ ['--p' as string]: `${(axis / (axes.length - 1)) * 100}%` }}>
            {axes.map((a, i) => (
              <li key={a.n} className={i <= axis ? 'is-reached' : ''}>
                <button type="button" aria-expanded={axis === i} onClick={() => setAxis(i)} onMouseEnter={() => setAxis(i)} onFocus={() => setAxis(i)}>
                  <span className="ab-dot" aria-hidden="true" />
                  <span className="ab-axe-n">Axe {a.n}</span>
                  <span className="ab-axe-t">{a.t}</span>
                </button>
                <p className={axis === i ? 'is-on' : ''}>{a.d}</p>
              </li>
            ))}
          </ol>
          <p className="m-small ab-road-note">Ces axes décrivent nos orientations de développement, non des réalisations accomplies.</p>
        </div>
      </section>

      {/* 08 — CTA */}
      <section className="m-section m-white ab-cta" aria-labelledby="ab-cta-t">
        <div className="container-main ab-cta-grid">
          <div>
            <h2 id="ab-cta-t" className="m-h2">Construisons ensemble votre prochain approvisionnement</h2>
            <p className="m-lead">Vous êtes grossiste, commerçant, revendeur ou responsable d’un établissement ? Échangeons sur vos besoins en produits agricoles et les solutions d’approvisionnement adaptées à votre activité.</p>
          </div>
          <div className="ab-cta-actions">
            <Link href="/pages/contact" className="m-btn m-btn-auto">Préparer ma demande</Link>
          </div>
        </div>
      </section>

      <style>{`
        .ab { color: var(--m-ink); }
        .ab p { margin: 0; }
        .ab .m-section { margin-top: 0 !important; }
        .ab .m-white + .m-white, .ab .m-soft + .m-soft { padding-top: 24px; }
        .ab .m-eyebrow + .m-h2 { margin-top: 12px; }

        /* Hero */
        .ab-hero { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); min-height: 480px; overflow: hidden; }
        .ab-hero-text { position: relative; z-index: 1; grid-column: 1; display: flex; align-items: center; padding-block: 56px; margin-inline: 0; max-width: none; width: 100%; }
        .ab-hero-copy { width: 100%; max-width: 640px; margin-left: auto; padding-right: 40px; padding-left: max(20px, calc((100vw - 1320px) / 2)); }
        .ab-hero-copy { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
        .ab-h1 { margin: 0; font-size: var(--m-fs-h1); font-weight: 600; line-height: 1.15; text-wrap: balance; color: var(--m-ink); }
        .ab-hero-p2 { margin-bottom: 4px !important; }
        .ab-hero-photo { position: absolute; top: 0; right: 0; bottom: 0; width: 55%; }
        .ab-hero-photo::before { content: ''; position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, #fff 0%, rgba(255,255,255,0) 38%); }

        /* Mission / vision */
        .ab-mv-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 64px; align-items: center; }
        .ab-mv-list { display: flex; flex-direction: column; gap: 40px; }
        .ab-mv-item { display: flex; align-items: flex-start; gap: 22px; }
        .ab-mv-item > div { display: flex; flex-direction: column; gap: 10px; font-size: var(--m-fs-body); line-height: 1.7; max-width: 520px; }
        .ab-mv-item .m-h3 { margin: 0; }
        .ab-mv-i { flex: none; display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--m-soft); color: var(--m-green); }
        .ab-mv-art { display: flex; justify-content: center; }
        .ab-art { width: 100%; height: auto; max-width: 440px; display: block; }
        .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
        .ab-ch-head { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); gap: 64px; align-items: end; padding-bottom: 36px; }
        .ab-ch-head .m-h2 { margin-top: 12px; max-width: 560px; }

        /* Pourquoi */
        .ab-why-head { text-align: center; max-width: 680px; margin: 0 auto 40px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .ab-why-head .m-h2 { text-wrap: balance; }
        .ab-why-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 64px; align-items: center; }
        .ab-why-frame { position: relative; }
        .ab-why-photo { position: relative; aspect-ratio: 4 / 3.4; border-radius: var(--m-radius); overflow: hidden; background: var(--m-soft); box-shadow: 0 18px 40px -24px rgba(26, 26, 26, 0.35); }
        .ab-why-img { opacity: 0; transition: opacity 400ms var(--m-ease); }
        .ab-why-img.is-on { opacity: 1; }
        .ab-acc { border-bottom: 1px solid var(--m-line); }
        .ab-acc-item { border-top: 1px solid var(--m-line); }
        .ab-acc-item h3 { margin: 0; }
        .ab-acc-item button { display: flex; align-items: center; justify-content: space-between; gap: 20px; width: 100%; padding: 16px 0; border: 0; background: none; font: inherit; font-size: 17px; font-weight: 600; line-height: 1.35; text-align: left; color: var(--m-ink); cursor: pointer; transition: color 180ms var(--m-ease); }
        .ab-acc-item button:hover, .ab-acc-item.is-open button { color: var(--m-green); }
        .ab-acc-item button svg { flex: none; transition: transform 250ms var(--m-ease); }
        .ab-acc-item.is-open button svg { transform: rotate(45deg); }
        .ab-acc-item button:focus-visible { outline: 2px solid var(--m-ink); outline-offset: 2px; }
        .ab-acc-panel { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 280ms var(--m-ease), visibility 0s linear 280ms; }
        .ab-acc-item.is-open .ab-acc-panel { grid-template-rows: 1fr; visibility: visible; transition: grid-template-rows 280ms var(--m-ease), visibility 0s; }
        .ab-acc-panel > div { overflow: hidden; min-height: 0; }
        .ab-acc-panel p { padding: 0 40px 20px 0; font-size: 15px; line-height: 1.65; }


        /* Perspective */
        .ab-axes { position: relative; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0 28px; margin: 0; padding: 0; list-style: none; }
        .ab-axes::before { content: ''; position: absolute; left: 0; right: 0; top: 7px; height: 2px; background: var(--m-line); }
        .ab-axes::after { content: ''; position: absolute; left: 0; top: 7px; height: 2px; width: calc(var(--p) * 0.75 + 0px); max-width: 100%; background: var(--m-green); transition: width 400ms var(--m-ease); }
        .ab-axes li { position: relative; z-index: 1; }
        .ab-axes button { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 0; border: 0; background: none; font: inherit; text-align: left; color: var(--m-ink); cursor: pointer; }
        .ab-dot { width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--m-line-green); background: #fff; margin-bottom: 14px; transition: background-color 250ms var(--m-ease), border-color 250ms var(--m-ease); }
        .ab-axes li.is-reached .ab-dot { background: var(--m-green); border-color: var(--m-green); }
        .ab-axe-n { font-size: var(--m-fs-small); font-weight: 600; color: var(--m-green); }
        .ab-axe-t { font-size: 18px; font-weight: 600; line-height: 1.3; }
        .ab-axes button:focus-visible { outline: 2px solid var(--m-ink); outline-offset: 4px; }
        .ab-axes li > p { margin-top: 10px !important; font-size: 15px; line-height: 1.65; color: rgba(26,26,26,.55); transition: color 250ms var(--m-ease); padding-right: 8px; }
        .ab-axes li > p.is-on { color: var(--m-ink); }
        .ab-road-note { margin-top: 28px !important; }

        /* CTA */
        .ab-cta { border-top: 1px solid var(--m-line); }
        .ab-cta-grid { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: 48px; align-items: center; }
        .ab-cta .m-lead { margin-top: 14px !important; max-width: 600px; }
        .ab-cta-actions { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }

        /* Tablette */
        @media (max-width: 1023px) {
          .ab-mv-grid, .ab-why-grid, .ab-ch-head, .ab-cta-grid { grid-template-columns: 1fr; gap: 32px; }
          .ab-ch-head { gap: 16px; padding-bottom: 28px; }
          .ab-axes { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 28px; }
          .ab-axes::before, .ab-axes::after { display: none; }
        }
        @media (max-width: 900px) {
          .ab-hero { grid-template-columns: 1fr; min-height: 0; }
          .ab-hero-text { padding-block: 40px 28px; }
          .ab-hero-copy { padding: 0 20px; max-width: none; }
          .ab-hero-photo { position: relative; width: 100%; height: 260px; }
          .ab-hero-photo::before { background: linear-gradient(180deg, #fff 0%, rgba(255,255,255,0) 30%); }
        }
        /* Mobile : schéma vertical, frise verticale */
        @media (max-width: 639px) {
          .ab-axes { grid-template-columns: 1fr; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ab-why-img, .ab-acc-panel, .ab-acc-item button svg, .ab-axes::after { transition: none; }
        }
      `}</style>
    </div>
  );
}
