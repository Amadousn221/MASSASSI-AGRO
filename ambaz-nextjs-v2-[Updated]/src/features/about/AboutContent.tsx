'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Plus, Target, Eye, Leaf } from 'lucide-react';
import { FaqSection } from '@/features/home/components/FaqSection';

/* ───────── Données ───────── */

const ABOUT_FAQ = [
  {
    q: 'Qui est MASSASSI-AGRO ?',
    a: 'MASSASSI-AGRO est un fournisseur de fruits et légumes en gros au Sénégal. Nous accompagnons les professionnels dans leurs achats de produits agricoles, grâce à notre réseau de fournisseurs et à notre connaissance du marché.',
  },
  {
    q: 'Quelle est notre activité ?',
    a: 'Nous vendons uniquement en gros, par volume : sacs, cartons et caisses, avec un minimum de commande par produit. Nous ne vendons ni au détail ni aux particuliers.',
  },
  {
    q: 'À qui nous adressons-nous ?',
    a: 'Aux grossistes, aux revendeurs, aux restaurants et aux hôtels qui cherchent un approvisionnement simple et structuré.',
  },
  {
    q: 'D’où viennent les produits ?',
    a: 'Nous nous approvisionnons auprès de nos fournisseurs et vérifions la disponibilité avant de confirmer chaque vente.',
  },
  {
    q: 'Comment se passe la livraison ?',
    a: 'La livraison se fait sur place, au lieu indiqué à la confirmation de la commande. Le transport est organisé et payé par l’acheteur.',
  },
  {
    q: 'Comment nous contacter ?',
    a: 'Passez par la page Contact en précisant votre activité et vos besoins : produits, quantités et fréquence. Nous vous répondons après vérification auprès de nos fournisseurs.',
  },
];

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

/* ───────── Page ───────── */

export function AboutContent() {
  const [reason, setReason] = useState(0);
  const [axis, setAxis] = useState(0);

  return (
    <div className="ab">
      {/* 01 — Hero */}
      <section className="ab-hero m-on-dark" aria-labelledby="ab-h1">
        <div className="ab-hero-text container-main">
          <div className="ab-hero-copy">
            <h1 id="ab-h1" className="ab-h1 m-rise m-rise-2">À propos de MASSASSI-AGRO</h1>
            <p className="m-lead m-rise m-rise-2">
              MASSASSI-AGRO accompagne les professionnels dans leurs achats de produits agricoles en gros au Sénégal, grâce à son réseau de fournisseurs et à sa connaissance du marché. Notre ambition : un approvisionnement plus simple, plus structuré et plus accessible.
            </p>
          </div>
        </div>
        <div className="ab-hero-photo" aria-hidden={false}>
          <Image src="/massassi/hero-home.jpg" alt="Récolte de bananes vertes, produit agricole du marché de gros" fill priority sizes="(max-width: 900px) 100vw, 55vw" style={{ objectFit: 'cover', objectPosition: '70% 50%' }} />
        </div>
      </section>

      {/* À propos de MASSASSI-AGRO */}
      <section className="m-section m-soft ab-about" aria-labelledby="ab-about-t">
        <div className="container-main ab-about-grid">
          <div>
            <p className="m-eyebrow">À propos</p>
            <h2 id="ab-about-t" className="m-h2">MASSASSI-AGRO, fournisseur de fruits et légumes en gros</h2>
          </div>
          <div className="ab-about-text">
            <p className="m-lead ab-about-short">
              MASSASSI-AGRO est un fournisseur de fruits et légumes en gros au Sénégal. Nous vendons uniquement par volume aux grossistes, revendeurs, restaurants et hôtels, avec un minimum de commande par produit. Livraison sur place, transport à la charge de l&apos;acheteur.
            </p>
            <p className="m-lead ab-about-full">
              MASSASSI-AGRO est un fournisseur de fruits et légumes en gros au Sénégal. Nous vendons uniquement
              par volume, en sacs, cartons et caisses, aux grossistes, aux revendeurs, aux restaurants et aux hôtels.
            </p>
            <p className="m-lead ab-about-full">
              Nous nous appuyons sur notre réseau de fournisseurs et sur notre connaissance du marché pour proposer
              les produits adaptés à chaque activité. La disponibilité est vérifiée avant chaque vente, avec un minimum
              de commande par produit. La livraison se fait sur place, au lieu indiqué à la confirmation, le transport étant
              organisé et payé par l&apos;acheteur.
            </p>
          </div>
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
                <p>Faciliter l’accès des professionnels aux produits agricoles en gros, avec des solutions d’approvisionnement adaptées à leur activité, à leurs volumes et à leurs exigences.</p>
              </div>
            </div>
            <div className="ab-mv-item">
              <span className="ab-mv-i"><Eye size={30} strokeWidth={1.5} aria-hidden={true} /></span>
              <div>
                <h3 className="m-h3">Notre vision</h3>
                <p>Devenir un acteur de référence de la distribution agricole au Sénégal, avec une chaîne d’approvisionnement plus structurée, transparente et connectée, qui rapproche fournisseurs et acheteurs professionnels.</p>
              </div>
            </div>
          </div>
          <div className="ab-mv-art">
            <Image src="/massassi/about.svg" alt="Illustration : une personne gravit des marches en regardant au loin avec une longue-vue" width={547} height={408} unoptimized style={{ width: "100%", height: "auto", maxWidth: 520 }} />
          </div>
        </div>
      </section>

      {/* 05 — Pourquoi choisir */}
      <section className="m-section m-white ab-why" aria-labelledby="ab-why-t">
        <div className="container-main">
          <div className="ab-why-head">
            <h2 id="ab-why-t" className="m-h2">Pourquoi MASSASSI-AGRO ?</h2>
            <div className="ab-sep" aria-hidden="true">
              <span /><Leaf size={22} strokeWidth={1.5} /><span />
            </div>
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
              <li key={a.n} className={`${i <= axis ? 'is-reached' : ''}${i < axis ? ' is-linked' : ''}`}>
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

      <FaqSection
        white
        eyebrow="À propos"
        title="Mieux nous connaître"
        desc="Les réponses aux questions sur MASSASSI-AGRO, notre activité et notre manière de travailler."
        items={ABOUT_FAQ}
        contactText="Écrivez-nous depuis la page Contact."
      />

      <style>{`
        .ab { color: var(--m-ink); }
        .ab p { margin: 0; }
        .ab .m-section { margin-top: 0 !important; }
        .ab .m-white + .m-white, .ab .m-soft + .m-soft { padding-top: 24px; }
        .ab .m-eyebrow + .m-h2 { margin-top: 12px; }

        /* À propos */
        .ab-about-grid { display: grid; gap: 24px; align-items: start; }
        .ab-about .m-eyebrow + .m-h2 { margin-top: 12px; }
        .ab-about-text { display: grid; gap: 16px; }
        .ab-about-text .m-lead { max-width: 62ch; }
        .ab-about-short { display: none; }
        @media (max-width: 639px) { .ab-about-short { display: block; } .ab-about-full { display: none; } }
        @media (min-width: 900px) { .ab-about-grid { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 64px; } }

        /* Hero */
        .ab-hero { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); min-height: 380px; overflow: hidden; background: #1b4d28; }
        .ab-hero-text { position: relative; z-index: 2; display: flex; align-items: center; padding-block: 48px; margin-inline: 0; max-width: none; width: 100%; }
        .ab-hero-copy { width: 50%; max-width: none; padding-right: 40px; padding-left: max(20px, calc((100vw - 1320px) / 2)); display: flex; flex-direction: column; align-items: flex-start; gap: 20px; }
        .ab-h1 { margin: 0; font-size: var(--m-fs-h1); font-weight: 600; line-height: 1.15; letter-spacing: -0.01em; text-wrap: balance; color: #fff; max-width: 20ch; }
        .ab-h1::after { content: ''; display: block; width: 160px; height: 2px; margin-top: 20px; background: #fff; }
        .ab-hero-copy .m-lead { font-size: 18px; line-height: 1.65; max-width: 52ch; color: rgba(255,255,255,0.92); }
        .ab-hero-photo { position: absolute; top: 0; right: 0; bottom: 0; width: 50%; z-index: 0; }
        .ab-hero-photo::before { content: ''; position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, #1b4d28 0%, rgba(27,77,40,0.6) 18%, rgba(27,77,40,0) 55%), rgba(22, 78, 34, 0.25); }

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
        .ab-why-head .m-h2 { text-wrap: balance; max-width: none; }
        .ab-sep { display: flex; align-items: center; justify-content: center; gap: 10px; color: var(--m-green); }
        .ab-sep span { display: block; width: 56px; height: 2px; background: var(--m-green); }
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
          /* Frise verticale interactive : un point par axe, le trait se remplit jusqu'à l'axe choisi */
          .ab-axes { grid-template-columns: 1fr; gap: 28px; max-width: 640px; }
          .ab-axes::before, .ab-axes::after { display: none; }
          .ab-axes li { padding-left: 36px; }
          .ab-axes li::before { content: ''; position: absolute; left: 7px; top: 18px; bottom: -28px; width: 2px; background: var(--m-line); transition: background-color 300ms var(--m-ease); }
          .ab-axes li:last-child::before { display: none; }
          .ab-axes li.is-linked::before { background: var(--m-green); }
          .ab-axes .ab-dot { position: absolute; left: 0; top: 2px; margin: 0; }
          .ab-axes button { min-height: 44px; justify-content: center; }
          .ab-axes li > p { margin-top: 4px !important; }
        }
        @media (max-width: 900px) {
          .ab-hero { grid-template-columns: 1fr; min-height: 0; }
          .ab-hero-text { padding-block: 32px; }
          .ab-hero-copy { padding: 0 20px; width: 100%; max-width: none; }
          .ab-hero-photo { position: absolute; inset: 0; width: 100%; height: auto; }
          .ab-hero-photo::before { background: rgba(22, 78, 34, 0.78); }
        }
        @media (prefers-reduced-motion: reduce) {
          .ab-axes li::before { transition: none; }
          .ab-why-img, .ab-acc-panel, .ab-acc-item button svg, .ab-axes::after { transition: none; }
        }
      `}</style>
    </div>
  );
}
