import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, Check } from 'lucide-react';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import productsData from '@/data/products.json';
import type { Product } from '@/types/product';
import { HomeProductCard } from '@/features/home/components/HomeProductCard';
import '@/features/home/massassi/home.css';

export const metadata: Metadata = {
  title: 'Accueil — Version 3 B2B | MASSASSI-AGRO',
  description: 'Catalogue et commandes de fruits et légumes en gros pour les professionnels au Sénégal.',
  robots: { index: false, follow: false },
};

const benefits = [
  ['01', 'Un interlocuteur commercial', 'Un point de contact pour regrouper vos besoins et suivre votre commande.'],
  ['02', 'Des volumes professionnels', 'Des conditionnements par sac, carton ou caisse selon les références.'],
  ['03', 'Des informations vérifiées', 'Les disponibilités et les conditions sont confirmées avant la préparation.'],
];

const journey = [
  ['01', 'Sélectionnez', 'Consultez les produits et indiquez vos quantités.'],
  ['02', 'Transmettez', 'Envoyez directement votre commande.'],
  ['03', 'Confirmez', 'Nous vérifions les disponibilités et les conditions.'],
  ['04', 'Réceptionnez', 'Enlèvement par vos soins ou transport organisé à vos frais.'],
];

export default function HomeVersionThree() {
  const catalog = getAgroCatalog();
  const products = productsData as Product[];
  const featured = catalog.slice(0, 8).flatMap(p => {
    const item = products.find(x => x.id === p.id);
    return item ? [item] : [];
  });

  return (
    <main className="hv2">
      <section className="hv2-hero hv3-hero">
        <div className="hv2-hero-photo"><Image src="/massassi/hero/massassi-hero-legumes-frais.webp" alt="Fruits et légumes frais en gros" fill priority sizes="(max-width: 800px) 100vw, 50vw" style={{objectFit:'cover'}} /></div>
        <div className="hv2-wrap hv2-hero-inner"><div className="hv2-hero-copy">
          <span className="hv2-eyebrow hv2-light">MASSASSI-AGRO · Achats professionnels au Sénégal</span>
          <h1>Votre approvisionnement en fruits et légumes, <em>plus simple.</em></h1>
          <p>Des prix par sac, carton ou caisse. Choisissez vos quantités, constituez votre panier et transmettez votre commande directement.</p>
          <div className="hv2-actions"><Link className="hv2-button" href="#selection">Consulter les prix <ArrowUpRight size={17}/></Link><Link className="hv2-secondary" href="/cart">Voir mon panier <ArrowRight size={16}/></Link></div>
        </div></div>
      </section>
      <section className="hv3-shortcuts hv2-wrap" aria-label="Accès rapides">
        <Link href="#selection"><span>01 / Catalogue</span><strong>Voir les produits et les prix</strong><ArrowUpRight size={18}/></Link>
        <Link href="/cart"><span>02 / Ma sélection</span><strong>Consulter mon panier</strong><ArrowUpRight size={18}/></Link>
        <Link href="/commandes-livraisons"><span>03 / Informations</span><strong>Commande et transport</strong><ArrowUpRight size={18}/></Link>
      </section>
      <section className="hv2-products hv2-wrap" id="selection">
        <div className="hv2-heading"><div><span className="hv2-eyebrow">Catalogue professionnel</span><h2>Achetez selon vos volumes.</h2><p>Sélectionnez vos produits et quantités. Prix affichés en FCFA selon les conditionnements ; disponibilité confirmée avant validation.</p></div><Link href="/shop" className="hv2-link">Voir tous les produits <ArrowUpRight size={16}/></Link></div>
        <div className="hv2-product-grid">{featured.map((p,i)=><div key={p.id} className="hv2-product"><HomeProductCard product={p} index={i} showCountdown={false} showScrollText={false}/></div>)}</div>
      </section>

      <div className="hv3-orderbar hv2-wrap"><div><strong>Vous avez trouvé vos produits ?</strong><p>Ajoutez-les au panier puis transmettez votre commande. Nous confirmons les disponibilités avant préparation.</p></div><Link href="/cart">Passer à mon panier <ArrowRight size={16}/></Link></div>

      <section className="hv2-benefits hv3-benefits"><div className="hv2-wrap hv2-benefit-grid">{benefits.map(([n,title,description])=><article key={n} className="hv2-benefit"><span>{n}</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>

      <section className="hv2-audience hv3-audience"><div className="hv2-wrap hv2-audience-grid">
        <div className="hv2-audience-photo"><Image src="/massassi/editorial/wholesale-market.webp" alt="Professionnels et produits frais dans un marché de gros" fill sizes="(max-width: 800px) 100vw, 50vw" style={{objectFit:'cover'}} /></div>
        <div className="hv2-audience-text"><span className="hv2-eyebrow">Acheter selon votre activité</span><h2>Des achats adaptés à votre métier.</h2><p>Du réassort d'un commerce aux besoins d'une cuisine professionnelle, nous recherchons les références et volumes adaptés à chaque commande.</p><div className="hv2-audience-row"><Check size={17}/><span>Grossistes et revendeurs</span></div><div className="hv2-audience-row"><Check size={17}/><span>Restaurants et métiers de bouche</span></div><div className="hv2-audience-row"><Check size={17}/><span>Hôtels et établissements professionnels</span></div><Link href="/shop" className="hv2-link">Choisir mes produits <ArrowUpRight size={16}/></Link></div>
      </div></section>

      <section className="hv2-process hv2-wrap"><div className="hv2-heading"><div><span className="hv2-eyebrow">Comment commander</span><h2>De votre panier à la réception.</h2></div><p>Les disponibilités et les modalités sont vérifiées avant confirmation.</p></div><div className="hv2-process-grid">{journey.map(([n,title,desc])=><article key={n}><span>{n}</span><h3>{title}</h3><p>{desc}</p></article>)}</div><div className="hv2-transport"><div><strong>Transport au choix du client</strong><p>Vous pouvez apporter votre transport ou demander à MASSASSI-AGRO de l'organiser. Les frais restent à votre charge.</p></div><Link href="/commandes-livraisons">Modalités de commande <ArrowRight size={16}/></Link></div></section>

      <section className="hv2-reassurance hv2-wrap" aria-labelledby="hv2-reassurance-title"><div><span className="hv2-eyebrow">Avant votre première commande</span><h2 id="hv2-reassurance-title">Des conditions claires, avant de confirmer.</h2></div><div><p>Les prix et conditionnements sont affichés dans le catalogue. Les disponibilités, les modalités de paiement et le transport sont précisés lors de la confirmation de commande. Aucun frais de transport n’est supposé gratuit.</p><div className="hv2-reassurance-links"><Link className="hv2-link" href="/commandes-livraisons">Commandes et livraisons <ArrowUpRight size={16}/></Link><Link className="hv2-link" href="/pages/contact">Nous contacter <ArrowUpRight size={16}/></Link></div></div></section>

      <section className="hv2-final"><div className="hv2-wrap hv2-final-grid"><div><span className="hv2-eyebrow hv2-light">Passer à l'action</span><h2>Votre prochaine commande commence ici.</h2><p>Sélectionnez vos références, indiquez vos quantités et transmettez votre commande.</p></div><Link href="/shop" className="hv2-button">Voir les produits <ArrowUpRight size={17}/></Link></div></section>
      <style>{`
        .hv3-hero{min-height:395px}.hv3-hero .hv2-hero-inner{padding:52px 0}.hv3-hero .hv2-hero h1{font-size:clamp(35px,4.2vw,55px)}.hv3-hero .hv2-hero-copy{max-width:620px}.hv3-shortcuts{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid #dfe7de}.hv3-shortcuts a{position:relative;display:flex;flex-direction:column;gap:9px;padding:25px 24px 25px 0;color:#1c3024;border-right:1px solid #e3eae2;margin-right:24px}.hv3-shortcuts a:last-child{border:0;margin-right:0}.hv3-shortcuts span{font-size:11px;letter-spacing:.05em;color:#5d8067}.hv3-shortcuts strong{font-size:14px;font-weight:600}.hv3-shortcuts svg{position:absolute;right:20px;bottom:27px;color:#438053}.hv3-orderbar{display:flex;align-items:center;justify-content:space-between;gap:30px;background:#eef4ed;padding:24px 30px;margin-bottom:65px}.hv3-orderbar strong{font-size:15px}.hv3-orderbar p{font-size:13px;color:#5e7062;margin:6px 0 0;line-height:1.6}.hv3-orderbar a{display:inline-flex;gap:10px;align-items:center;background:#17432b;color:white;padding:13px 18px;white-space:nowrap;font-size:13px}.hv3-benefits{background:#fff!important}.hv3-audience{background:#f6f8f5!important}@media(max-width:850px){.hv3-shortcuts{grid-template-columns:1fr}.hv3-shortcuts a{margin-right:0;border-right:0;border-bottom:1px solid #e3eae2;padding:20px 25px 20px 0}.hv3-shortcuts a:last-child{border-bottom:0}.hv3-orderbar{flex-direction:column;align-items:flex-start}}@media(max-width:550px){.hv3-hero{min-height:420px}.hv3-hero .hv2-hero-inner{padding:45px 0}.hv3-orderbar{margin-bottom:40px;padding:22px}}.hv2{color:#1c3024;background:#fff}.hv2-wrap{width:min(1160px,calc(100% - 48px));margin-inline:auto}.hv2 h1,.hv2 h2,.hv2 h3,.hv2 p{margin-top:0}.hv2 a{text-decoration:none}.hv2-eyebrow{display:block;font-size:11px;letter-spacing:.12em;text-transform:uppercase;font-weight:650;color:#39764c;margin-bottom:20px}.hv2-light{color:#bedac4}.hv2 h2{font-size:clamp(27px,3vw,39px);font-weight:550;letter-spacing:-.035em;line-height:1.23}
        .hv2-hero{position:relative;min-height:490px;background:#17432b;color:#fff;display:flex;align-items:center;overflow:hidden}.hv2-hero-photo{position:absolute;inset:0 0 0 44%}.hv2-hero-photo:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#17432b 0%,rgba(23,67,43,.6) 27%,rgba(23,67,43,.05) 100%)}.hv2-hero-inner{position:relative;z-index:1;padding:70px 0}.hv2-hero-copy{max-width:570px}.hv2-hero h1{font-size:clamp(39px,4.8vw,63px);line-height:1.08;letter-spacing:-.045em;font-weight:550;color:#fff;margin-bottom:23px}.hv2-hero h1 em{font-style:normal;color:#b9d8bc}.hv2-hero p{font-size:16px;line-height:1.8;color:#e1ede3;max-width:490px;margin-bottom:28px}.hv2-actions{display:flex;align-items:center;gap:30px;flex-wrap:wrap}.hv2-button{display:inline-flex;align-items:center;justify-content:center;gap:10px;background:transparent;color:#fff;border:1px solid #fff;padding:8px 16px;font-size:12px;font-weight:500}.hv2-button:hover{background:rgba(255,255,255,0.1);color:#fff}.hv2-secondary{display:inline-flex;align-items:center;gap:8px;color:#fff;font-size:12px;font-weight:500;border-bottom:1px solid rgba(255,255,255,0.4);padding-bottom:2px}.hv2-secondary:hover{color:#c9e5cd}
        .hv2-intro{padding:100px 0;display:grid;grid-template-columns:1fr 1fr;gap:11%}.hv2-intro h2{max-width:480px}.hv2-intro p{font-size:15px;line-height:1.9;color:#536659;margin-bottom:26px}.hv2-link{display:inline-flex;align-items:center;gap:9px;font-size:13px;font-weight:650;color:#27643b;border-bottom:1px solid #27643b;padding-bottom:6px}.hv2-link:hover{color:#123c24}
        .hv2-benefits{background:#f6f8f5;border-block:1px solid #e5ebe3;padding:40px 0}.hv2-benefit-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:45px}.hv2-benefit{border-left:1px solid #cbd8cc;padding-left:24px}.hv2-benefit>span{font-size:12px;color:#448254;font-weight:650}.hv2-benefit h3{font-size:17px;letter-spacing:-.015em;font-weight:650;margin:13px 0 10px}.hv2-benefit p{font-size:13px;color:#617265;line-height:1.75;margin:0}
        .hv2-products{padding:65px 0 85px}.hv2-heading{display:flex;align-items:end;justify-content:space-between;gap:30px;margin-bottom:45px}.hv2-heading h2{margin-bottom:12px}.hv2-heading p{font-size:14px;line-height:1.7;color:#68776b;max-width:490px;margin:0}.hv2-heading>.hv2-link{white-space:nowrap;margin-bottom:8px}.hv2-product-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px}.hv2-product{min-width:0}.hv2-product .hm-product-card{height:100%}
        .hv2-audience{background:#fff;padding:85px 0}.hv2-audience-grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(35px,7vw,95px);align-items:center}.hv2-audience-photo{position:relative;min-height:450px;overflow:hidden}.hv2-audience-text h2{margin-bottom:20px}.hv2-audience-text>p{font-size:15px;line-height:1.85;color:#5e7062;margin-bottom:26px}.hv2-audience-row{display:flex;gap:12px;align-items:center;border-top:1px solid #dce5da;padding:14px 0;font-size:14px}.hv2-audience-row svg{color:#387c4c;flex-shrink:0}.hv2-audience-text .hv2-link{margin-top:20px}
        .hv2-process{padding:100px 0}.hv2-process-grid{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #c6d6c7}.hv2-process-grid article{padding:28px 22px 20px 0;margin-right:22px;border-right:1px solid #e1e8e0}.hv2-process-grid article:last-child{margin-right:0;border-right:0}.hv2-process-grid article>span{font-size:12px;font-weight:650;color:#3b8050}.hv2-process-grid h3{font-size:18px;font-weight:650;margin:25px 0 12px}.hv2-process-grid p{font-size:13px;line-height:1.8;color:#667568}.hv2-transport{margin-top:34px;background:#eef4ed;padding:25px 28px;display:flex;align-items:center;justify-content:space-between;gap:25px}.hv2-transport strong{font-size:14px}.hv2-transport p{font-size:13px;line-height:1.7;color:#586d5e;margin:6px 0 0;max-width:700px}.hv2-transport a{display:inline-flex;gap:8px;align-items:center;white-space:nowrap;color:#27643b;font-size:13px;font-weight:650}
        .hv2-reassurance{display:grid;grid-template-columns:1fr 1fr;gap:10%;padding:75px 0;border-top:1px solid #e2e9e1}.hv2-reassurance p{font-size:14px;line-height:1.85;color:#5d7062}.hv2-reassurance-links{display:flex;gap:25px;flex-wrap:wrap;margin-top:25px}.hv2-final{background:#173f2b;color:#fff;padding:75px 0}.hv2-final-grid{display:flex;justify-content:space-between;align-items:center;gap:30px}.hv2-final h2{color:#fff;max-width:640px}.hv2-final p{font-size:14px;color:#d1dfd2;margin:0}
        @media(max-width:850px){.hv2-hero-photo{inset:0}.hv2-hero-photo:after{background:rgba(23,67,43,.8)}.hv2-intro,.hv2-audience-grid,.hv2-reassurance{grid-template-columns:1fr;gap:30px}.hv2-intro{padding:70px 0}.hv2-benefit-grid{gap:20px}.hv2-product-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.hv2-audience-photo{min-height:330px}.hv2-process-grid{grid-template-columns:repeat(2,1fr)}.hv2-process-grid article:nth-child(2){border-right:0}.hv2-final-grid{align-items:flex-start;flex-direction:column}}
        @media(max-width:550px){.hv2-wrap{width:calc(100% - 36px)}.hv2-hero{min-height:450px}.hv2-hero-inner{padding:55px 0}.hv2-hero h1{font-size:39px}.hv2-benefit-grid{grid-template-columns:1fr}.hv2-benefit{padding-left:18px}.hv2-products,.hv2-process{padding:55px 0}.hv2-heading{align-items:flex-start;flex-direction:column;gap:15px}.hv2-product-grid{gap:12px}.hv2-audience{padding:60px 0}.hv2-audience-photo{min-height:260px}.hv2-process-grid{grid-template-columns:1fr}.hv2-process-grid article{border-right:0;border-bottom:1px solid #e1e8e0;margin-right:0}.hv2-transport{align-items:flex-start;flex-direction:column}.hv2-final{padding:65px 0}}
      `}</style>
    </main>
  );
}
