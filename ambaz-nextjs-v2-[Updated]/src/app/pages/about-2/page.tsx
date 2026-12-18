import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, Check, ChevronRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'À propos — Version 2 | MASSASSI-AGRO',
  description: 'Découvrez la vision et le fonctionnement de MASSASSI-AGRO, distributeur de fruits et légumes en gros au Sénégal.',
  robots: { index: false, follow: false },
};

const steps = [
  { n: '01', title: 'Vous choisissez', detail: 'Sélectionnez les produits et conditionnements adaptés à vos besoins professionnels.' },
  { n: '02', title: 'Nous vérifions', detail: 'Nous consultons nos fournisseurs pour confirmer les disponibilités et les conditions.' },
  { n: '03', title: 'Nous préparons', detail: 'Votre commande est préparée après confirmation selon les modalités convenues.' },
  { n: '04', title: 'Vous réceptionnez', detail: 'Vous organisez votre enlèvement ou MASSASSI-AGRO organise le transport, à vos frais.' },
];

export default function AboutVersionTwo() {
  return (
    <main className="a2">
      <section className="a2-hero">
        <div className="a2-hero-media"><Image src="/massassi/editorial/wholesale-customer.webp" alt="Professionnels échangeant autour de caisses de fruits et légumes" fill priority sizes="(max-width: 800px) 100vw, 55vw" style={{objectFit:'cover'}} /></div>
        <div className="a2-hero-content">
          <nav className="a2-crumb" aria-label="Fil d'Ariane"><Link href="/">Accueil</Link><ChevronRight size={13} aria-hidden="true"/><Link href="/pages/about">À propos</Link><ChevronRight size={13} aria-hidden="true"/><span aria-current="page">Version 2</span></nav>
          <span className="a2-kicker">Notre entreprise</span>
          <h1>Le commerce de gros,<br/><em>plus simple.</em></h1>
          <p>MASSASSI-AGRO facilite l’achat de fruits et légumes en gros pour les professionnels au Sénégal. Un interlocuteur, plusieurs sources d’approvisionnement, une commande adaptée à votre activité.</p>
          <Link className="a2-hero-link" href="/shop">Explorer nos produits <ArrowUpRight size={17} aria-hidden="true"/></Link>
        </div>
      </section>

      <section className="a2-intro a2-container">
        <div className="a2-intro-label"><span className="a2-overline">01 / Qui sommes-nous ?</span><h2>Un lien entre les fournisseurs et les professionnels.</h2></div>
        <div className="a2-intro-copy"><p>Nous développons une activité de distribution de fruits et légumes en gros au Sénégal. Notre rôle est de simplifier les achats des grossistes, revendeurs, commerçants, restaurants et hôtels.</p><p>Plutôt que de multiplier les démarches, nos clients peuvent regrouper leurs besoins et nous transmettre une commande. Nous vérifions ensuite les disponibilités et confirmons les conditions avant l’approvisionnement.</p></div>
      </section>

      <section className="a2-photo-section">
        <div className="a2-container a2-photo-grid">
          <div className="a2-photo-main"><Image src="/massassi/editorial/fresh-produce-warehouse.webp" alt="Fruits et légumes conditionnés en caisses dans un entrepôt" fill sizes="(max-width: 800px) 100vw, 55vw" style={{objectFit:'cover'}} /></div>
          <div className="a2-photo-copy">
            <span className="a2-overline">02 / Notre approche</span>
            <h2>Des achats pensés pour votre réalité.</h2>
            <p>Chaque activité a ses contraintes de volume, de conditionnement et de fréquence. Nous partons de vos besoins réels pour rechercher les produits disponibles auprès de notre réseau de fournisseurs.</p>
            <div className="a2-rule"><Check size={18}/><span>Des produits et conditionnements adaptés</span></div>
            <div className="a2-rule"><Check size={18}/><span>Plusieurs références dans une commande</span></div>
            <div className="a2-rule"><Check size={18}/><span>Des disponibilités vérifiées avant confirmation</span></div>
            <Link className="a2-text-link" href="/nos-clients">Découvrir les professionnels que nous servons <ArrowUpRight size={16}/></Link>
          </div>
        </div>
      </section>

      <section className="a2-process a2-container">
        <div className="a2-section-head"><div><span className="a2-overline">03 / Comment nous travaillons</span><h2>Un parcours clair, de la sélection à la réception.</h2></div><p>Une commande directe, avec validation des disponibilités et des modalités avant exécution.</p></div>
        <div className="a2-steps">{steps.map(step=><article className="a2-step" key={step.n}><span className="a2-step-num">{step.n}</span><h3>{step.title}</h3><p>{step.detail}</p></article>)}</div>
        <div className="a2-transport"><div><strong>Deux possibilités de transport</strong><p>Enlèvement avec votre transport ou livraison organisée par MASSASSI-AGRO. Les frais de transport sont à la charge du client dans les deux cas.</p></div><Link href="/commandes-livraisons">Voir les modalités <ArrowRight size={16}/></Link></div>
      </section>

      <section className="a2-outlook"><div className="a2-container a2-outlook-grid"><div><span className="a2-overline">04 / Notre ambition</span><h2>Grandir avec les professionnels que nous accompagnons.</h2></div><p>Élargir progressivement notre offre, rendre les produits plus faciles à consulter et construire une relation commerciale durable, fondée sur des informations claires et des engagements réalistes.</p></div></section>

      <section className="a2-cta"><div className="a2-container a2-cta-inner"><div><span className="a2-overline">Travaillons ensemble</span><h2>Préparez votre prochain achat en gros.</h2><p>Découvrez notre sélection et transmettez votre commande.</p></div><Link href="/shop">Voir les produits <ArrowUpRight size={17}/></Link></div></section>
      <style>{`
        .a2{color:#1e3227;background:#fff}.a2-container{width:min(1160px,calc(100% - 48px));margin-inline:auto}.a2 h1,.a2 h2,.a2 h3,.a2 p{margin-top:0}.a2 a{text-decoration:none}
        .a2-hero{min-height:396px;position:relative;display:flex;align-items:center;background:#18462c;color:#fff;overflow:hidden}.a2-hero-media{position:absolute;inset:0 0 0 45%}.a2-hero-media:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#18462c 0%,rgba(24,70,44,.65) 22%,rgba(24,70,44,.05) 100%)}.a2-hero-content{position:relative;z-index:1;width:min(1160px,calc(100% - 48px));margin:auto;padding:54px 0;max-width:1160px}.a2-hero-content>*{max-width:565px}.a2-crumb{display:flex;align-items:center;gap:8px;font-size:12px;margin-bottom:38px;color:#d8e8d9}.a2-crumb a{color:#d8e8d9}.a2-crumb a:hover{text-decoration:underline}.a2-kicker,.a2-overline{display:block;font-size:11px;font-weight:650;letter-spacing:.12em;text-transform:uppercase}.a2-kicker{color:#bdd4c0;margin-bottom:13px}.a2-hero h1{font-size:clamp(34px,4.3vw,57px);font-weight:550;line-height:1.1;letter-spacing:-.04em;margin-bottom:23px;color:#fff}.a2-hero h1 em{font-style:normal;color:#b5d7b6}.a2-hero p{font-size:15px;line-height:1.8;color:#e1ece1;max-width:500px;margin-bottom:26px}.a2-hero-link{display:inline-flex;align-items:center;gap:10px;color:#fff;font-size:13px;font-weight:600;border-bottom:1px solid #a6c8aa;padding-bottom:7px}.a2-hero-link:hover{color:#c9e4cc}
        .a2-overline{color:#3c7950;margin-bottom:20px}.a2 h2{font-size:clamp(27px,3vw,38px);font-weight:560;line-height:1.25;letter-spacing:-.03em}.a2-intro{padding-top:95px;padding-bottom:100px;display:grid;grid-template-columns:1fr 1fr;gap:10%}.a2-intro h2{max-width:470px}.a2-intro-copy{padding-top:32px}.a2-intro-copy p,.a2-photo-copy>p,.a2-outlook p{font-size:15px;line-height:1.9;color:#56675b}.a2-intro-copy p+p{margin-top:18px}
        .a2-photo-section{background:#f6f8f5;padding:75px 0}.a2-photo-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(35px,6vw,90px);align-items:center}.a2-photo-main{position:relative;min-height:480px;overflow:hidden;border-radius:3px}.a2-photo-copy{padding:20px 0}.a2-photo-copy h2{max-width:460px;margin-bottom:22px}.a2-photo-copy>p{margin-bottom:30px}.a2-rule{display:flex;gap:13px;align-items:center;border-top:1px solid #d8e1d7;padding:15px 0;font-size:14px}.a2-rule svg{color:#36774b;flex-shrink:0}.a2-text-link{display:inline-flex;align-items:center;gap:9px;color:#27663d;font-size:13px;font-weight:650;margin-top:20px;border-bottom:1px solid #27663d;padding-bottom:6px}
        .a2-process{padding-top:100px;padding-bottom:100px}.a2-section-head{display:flex;align-items:end;justify-content:space-between;gap:40px;margin-bottom:50px}.a2-section-head h2{max-width:600px;margin:0}.a2-section-head>p{max-width:310px;color:#657368;line-height:1.7;font-size:14px;margin:0}.a2-steps{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #cad8cc}.a2-step{padding:30px 25px 28px 0;border-right:1px solid #e1e8e0;margin-right:25px}.a2-step:last-child{border:0;margin-right:0}.a2-step-num{font-size:13px;color:#39784d;font-weight:650}.a2-step h3{font-size:18px;font-weight:600;letter-spacing:-.015em;margin:27px 0 12px}.a2-step p{font-size:13px;line-height:1.8;color:#647367}.a2-transport{display:flex;justify-content:space-between;align-items:center;gap:35px;margin-top:35px;background:#edf3ed;padding:25px 30px}.a2-transport strong{font-size:15px}.a2-transport p{margin:7px 0 0;color:#526858;font-size:13px;line-height:1.65;max-width:720px}.a2-transport a{display:inline-flex;align-items:center;gap:8px;color:#235d36;font-weight:650;font-size:13px;white-space:nowrap}
        .a2-outlook{background:#f7f8f5;padding:83px 0}.a2-outlook-grid{display:grid;grid-template-columns:1fr 1fr;gap:10%;align-items:center}.a2-outlook h2{max-width:540px;margin:0}.a2-outlook p{margin:0}.a2-cta{background:#173f2c;padding:72px 0;color:#fff}.a2-cta-inner{display:flex;justify-content:space-between;align-items:center;gap:30px}.a2-cta .a2-overline{color:#bad5bf}.a2-cta h2{color:#fff;margin-bottom:10px}.a2-cta p{font-size:14px;color:#cdddcf;margin:0}.a2-cta a{display:inline-flex;align-items:center;gap:18px;background:#fff;color:#18462c;padding:16px 22px;white-space:nowrap;font-size:13px;font-weight:650}.a2-cta a:hover{background:#e5f1e5}
        @media(max-width:850px){.a2-hero-media{inset:0}.a2-hero-media:after{background:rgba(24,70,44,.82)}.a2-intro,.a2-photo-grid,.a2-outlook-grid{grid-template-columns:1fr;gap:25px}.a2-intro{padding:70px 0}.a2-intro-copy{padding-top:0}.a2-photo-main{min-height:350px}.a2-steps{grid-template-columns:repeat(2,1fr)}.a2-step:nth-child(2){border-right:0}.a2-section-head{align-items:start;flex-direction:column}.a2-cta-inner{align-items:flex-start;flex-direction:column}}
        @media(max-width:550px){.a2-container,.a2-hero-content{width:calc(100% - 36px)}.a2-hero{min-height:360px}.a2-crumb{margin-bottom:25px}.a2-hero h1{font-size:36px}.a2-photo-section{padding:55px 0}.a2-photo-main{min-height:270px}.a2-process{padding:65px 0}.a2-steps{grid-template-columns:1fr}.a2-step{border-right:0;border-bottom:1px solid #e1e8e0;margin-right:0;padding:23px 0}.a2-step h3{margin:15px 0 8px}.a2-transport{flex-direction:column;align-items:flex-start;padding:22px}.a2-outlook{padding:65px 0}}
      `}</style>
    </main>
  );
}
