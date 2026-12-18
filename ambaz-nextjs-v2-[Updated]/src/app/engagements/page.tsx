import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Leaf, BadgeCheck, Handshake, ClipboardCheck, PackageCheck, RefreshCcw, MonitorSmartphone, Scale } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Nos engagements',
  description: 'Découvrez les engagements de MASSASSI-AGRO pour des achats professionnels de fruits et légumes en gros au Sénégal.',
  alternates: { canonical: '/engagements' },
};

const engagements = [
  { Icon: Leaf, title: 'Qualité des produits', text: 'Nous accordons une attention particulière à la qualité et aux caractéristiques des fruits et légumes proposés aux professionnels.' },
  { Icon: BadgeCheck, title: 'Informations claires', text: 'Nous précisons les conditionnements, les volumes et les conditions commerciales utiles avant la confirmation de commande.' },
  { Icon: Handshake, title: 'Relations de confiance', text: 'Nous privilégions des échanges transparents avec les fournisseurs et les acheteurs professionnels.' },
  { Icon: ClipboardCheck, title: 'Disponibilités vérifiées', text: 'Chaque commande fait l’objet d’une vérification des disponibilités avant sa validation.' },
  { Icon: Scale, title: 'Prix communiqués', text: 'Les prix sont consultables sur le site et peuvent évoluer selon les disponibilités et les conditions du marché.' },
  { Icon: MonitorSmartphone, title: 'Commandes simplifiées', text: 'Notre parcours en ligne permet de réunir plusieurs références dans une même commande professionnelle.' },
  { Icon: PackageCheck, title: 'Conditionnements adaptés', text: 'Nous proposons des achats en volume, selon les unités et quantités minimales indiquées pour chaque produit.' },
  { Icon: RefreshCcw, title: 'Approche responsable', text: 'Nous cherchons à mieux anticiper les besoins et à coordonner les commandes pour limiter les achats inutiles.' },
];

export default function EngagementsPage() {
  return (
    <div className="eng-page">
      <section className="eng-hero" aria-labelledby="eng-title">
        <div className="eng-hero-media">
          <Image src="/massassi/editorial/produce-delivery.webp" alt="Caisses de fruits et légumes préparées pour des acheteurs professionnels" fill priority sizes="(max-width: 850px) 100vw, 48vw" style={{objectFit:'cover'}} />
        </div>
        <div className="eng-hero-copy">
          <div className="eng-copy-inner">
            <p className="eng-eyebrow">Notre démarche</p>
            <h1 id="eng-title">Des engagements concrets pour vos achats en gros</h1>
            <p>Chez MASSASSI-AGRO, nous facilitons l'approvisionnement des professionnels en privilégiant la clarté des échanges, la vérification des disponibilités et une organisation adaptée aux réalités du marché.</p>
            <Link href="/shop" className="eng-link">Découvrir nos produits <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>

      <section className="eng-values" aria-labelledby="eng-values-title">
        <div className="eng-container">
          <div className="eng-heading">
            <p className="eng-eyebrow">Nos principes</p>
            <h2 id="eng-values-title">Nos engagements</h2>
            <p>Huit principes guident notre façon de travailler avec les acheteurs et les fournisseurs. Des engagements adaptés à la distribution professionnelle, sans promesses que nous ne pourrions garantir.</p>
          </div>
          <div className="eng-grid">
            {engagements.map(({Icon,title,text},index) => (
              <article className="eng-item" key={title}>
                <div className="eng-icon"><Icon size={27} strokeWidth={1.5} aria-hidden="true" /></div>
                <span className="eng-number">{String(index+1).padStart(2,'0')}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="eng-end">
        <div className="eng-container eng-end-inner">
          <div><p className="eng-eyebrow">Travaillons ensemble</p><h2>Un approvisionnement pensé pour les professionnels.</h2></div>
          <Link href="/shop" className="eng-button">Voir les produits <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <style>{`
        .eng-page { color:#193629; background:#fff; }
        .eng-container { width:min(1160px,calc(100% - 48px)); margin-inline:auto; }
        .eng-hero { display:grid; grid-template-columns:1fr 1fr; min-height:490px; }
        .eng-hero-media { position:relative; min-height:440px; overflow:hidden; background:#e9ece4; }
        .eng-hero-copy { display:flex; align-items:center; background:#f6f8f4; padding:70px clamp(32px,5vw,90px); }
        .eng-copy-inner { max-width:540px; }
        .eng-eyebrow { color:#356c45; text-transform:uppercase; letter-spacing:.12em; font-size:12px; font-weight:650; margin:0 0 18px; }
        .eng-hero h1 { font-size:clamp(30px,3.4vw,46px); line-height:1.16; letter-spacing:-.035em; font-weight:600; margin:0 0 22px; }
        .eng-hero-copy p:not(.eng-eyebrow) { color:#4e5b52; font-size:15px; line-height:1.8; margin:0 0 26px; }
        .eng-link { color:#245c35; font-weight:650; font-size:14px; text-decoration:none; border-bottom:1px solid #245c35; padding-bottom:5px; }
        .eng-link span { margin-left:8px; }
        .eng-values { padding:95px 0 105px; }
        .eng-heading { max-width:680px; margin:0 auto 60px; text-align:center; }
        .eng-heading h2 { font-size:clamp(30px,3vw,42px); font-weight:600; letter-spacing:-.03em; margin:0 0 15px; }
        .eng-heading > p:last-child { color:#67726a; line-height:1.75; font-size:15px; margin:0; }
        .eng-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:52px 28px; }
        .eng-item { position:relative; text-align:center; padding:6px 10px; }
        .eng-icon { display:grid; place-items:center; width:78px; height:78px; margin:0 auto 24px; color:#286244; background:#eef3ec; border-radius:50%; }
        .eng-number { display:block; font-size:11px; color:#91a198; letter-spacing:.1em; margin-bottom:12px; }
        .eng-item h3 { font-size:17px; font-weight:600; line-height:1.35; margin:0 0 13px; }
        .eng-item p { color:#66716a; font-size:14px; line-height:1.75; margin:0; }
        .eng-end { background:#173f2c; color:#fff; padding:58px 0; }
        .eng-end-inner { display:flex; justify-content:space-between; align-items:center; gap:32px; }
        .eng-end .eng-eyebrow { color:#b8d8bd; }
        .eng-end h2 { font-size:clamp(22px,2.4vw,32px); font-weight:550; margin:0; max-width:610px; line-height:1.3; }
        .eng-button { display:inline-flex; align-items:center; gap:20px; white-space:nowrap; background:#fff; color:#173f2c; padding:15px 22px; font-size:13px; font-weight:650; text-decoration:none; }
        .eng-button:hover { background:#e9f2e8; }
        @media(max-width:950px) { .eng-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
        @media(max-width:850px) { .eng-hero { grid-template-columns:1fr; } .eng-hero-media { min-height:310px; } .eng-hero-copy { padding:48px 28px; } }
        @media(max-width:560px) { .eng-container { width:calc(100% - 36px); } .eng-grid { grid-template-columns:1fr 1fr; gap:38px 14px; } .eng-item { padding:0; } .eng-icon { width:66px; height:66px; } .eng-item h3 { font-size:15px; } .eng-item p { font-size:13px; } .eng-values { padding:65px 0; } .eng-heading { margin-bottom:42px; } .eng-end-inner { flex-direction:column; align-items:flex-start; } }
        @media(max-width:370px) { .eng-grid { grid-template-columns:1fr; } }
      `}</style>
    </div>
  );
}
