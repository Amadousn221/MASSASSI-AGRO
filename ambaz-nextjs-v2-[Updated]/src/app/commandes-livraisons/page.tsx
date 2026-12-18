import { HeroBreadcrumb } from '@/components/layout/HeroBreadcrumb';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, ClipboardCheck, PackageCheck, Truck, CreditCard, ArrowUpRight, Info } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Commandes & livraisons | MASSASSI-AGRO',
  description: 'Comment commander des fruits et légumes en gros chez MASSASSI-AGRO : validation, retrait ou livraison avec transport à la charge du client.',
};

const stages = [
  { Icon: ShoppingCart, title: 'Préparez votre panier', text: 'Sélectionnez vos produits, leurs conditionnements et les quantités souhaitées.' },
  { Icon: ClipboardCheck, title: 'Transmettez la commande', text: 'Renseignez vos coordonnées et envoyez votre commande directement depuis le site.' },
  { Icon: PackageCheck, title: 'Recevez la confirmation', text: 'Notre équipe vérifie les disponibilités et vous confirme les conditions commerciales et de transport.' },
  { Icon: Truck, title: 'Choisissez le transport', text: 'Enlevez la marchandise avec votre transporteur ou demandez une livraison organisée par MASSASSI-AGRO. Les frais restent à votre charge.' },
];

export default function CommandesLivraisonsPage() {
  return (
    <main className="cl-page">
      <section className="cl-hero" aria-labelledby="cl-title">
        <div className="cl-hero-inner"><div className="cl-hero-copy">
          <HeroBreadcrumb current="Commandes & livraisons" parent={{label:'Nos services',href:'/services'}} />
            <h1 id="cl-title">Commandes & livraisons</h1>
          <p>Un parcours de commande pensé pour les professionnels, de la sélection des produits à la réception de vos marchandises.</p>
        </div></div>
        <div className="cl-hero-photo"><Image src="/massassi/editorial/produce-preparation.webp" alt="Professionnels échangeant au marché de gros" fill priority sizes="(max-width: 900px) 100vw, 55vw" style={{objectFit:'cover'}} /></div>
      </section>

      <section className="cl-steps" aria-labelledby="cl-steps-title">
        <div className="cl-container">
          <div className="cl-heading"><span className="cl-eyebrow">Le fonctionnement</span><h2 id="cl-steps-title">Commander en quatre étapes</h2><p>Un processus clair pour préparer vos achats, sans demande de devis préalable.</p></div>
          <div className="cl-stage-grid">
            {stages.map(({Icon,title,text},i)=><article className="cl-stage" key={title}>
              <span className="cl-stage-icon"><Icon size={26} strokeWidth={1.6} aria-hidden="true"/></span>
              <span className="cl-index">{String(i+1).padStart(2,'0')}</span>
              <h3>{title}</h3><p>{text}</p>
            </article>)}
          </div>
        </div>
      </section>

      <section className="cl-detail" aria-labelledby="cl-detail-title">
        <div className="cl-container cl-detail-grid">
          <div className="cl-detail-photo"><Image src="/massassi/editorial/produce-delivery.webp" alt="Caisses de fruits et légumes destinées aux professionnels" fill sizes="(max-width: 850px) 100vw, 45vw" style={{objectFit:'cover'}} /></div>
          <div className="cl-detail-copy">
            <span className="cl-eyebrow">Organisation pratique</span>
            <h2 id="cl-detail-title">Une commande confirmée avant le transport</h2>
            <p>Vous choisissez vos produits et transmettez votre commande. MASSASSI-AGRO vérifie ensuite les disponibilités auprès de ses fournisseurs avant de confirmer la commande et ses conditions.</p>
            <p>Après confirmation, vous pouvez organiser votre propre enlèvement ou demander une livraison avec les moyens de transport de MASSASSI-AGRO. Les frais de transport, à votre charge, sont précisés selon l’option retenue.</p>
            <Link href="/shop" className="cl-text-link">Consulter nos produits <ArrowUpRight size={17} aria-hidden="true"/></Link>
          </div>
        </div>
      </section>

      <section className="cl-practical" aria-labelledby="cl-practical-title">
        <div className="cl-container">
          <div className="cl-heading"><span className="cl-eyebrow">À savoir</span><h2 id="cl-practical-title">Conditions pratiques</h2></div>
          <div className="cl-practical-grid">
            <article><Truck size={29} strokeWidth={1.5} aria-hidden="true"/><div><h3>Deux options de transport</h3><p>Vous pouvez enlever la commande avec votre propre transport ou demander une livraison organisée par MASSASSI-AGRO. Dans les deux cas, les frais de transport sont à votre charge et confirmés avant l’expédition.</p></div></article>
            <article><CreditCard size={29} strokeWidth={1.5} aria-hidden="true"/><div><h3>Conditions de règlement</h3><p>Les modalités de paiement sont communiquées lors de la confirmation de commande. Aucun paiement en ligne n’est présumé.</p></div></article>
            <article><Info size={29} strokeWidth={1.5} aria-hidden="true"/><div><h3>Disponibilité des produits</h3><p>Les disponibilités et les conditions commerciales sont vérifiées avant validation définitive de votre commande.</p></div></article>
          </div>
        </div>
      </section>

      <section className="cl-cta"><div className="cl-container cl-cta-inner">
        <div><span className="cl-eyebrow">Votre prochain achat</span><h2>Préparez votre commande de fruits et légumes en gros.</h2></div>
        <Link href="/shop" className="cl-button">Voir les produits <ArrowUpRight size={17} aria-hidden="true"/></Link>
      </div></section>
      <style>{`
        .cl-page{background:#fff;color:#193629}.cl-container{width:min(1160px,calc(100% - 48px));margin-inline:auto}
        .cl-hero{position:relative;display:flex;align-items:center;min-height:380px;background:#1b4d28;overflow:hidden;color:#fff}
        .cl-hero-inner{position:relative;z-index:2;width:100%;padding:55px max(28px,calc((100vw - 1320px)/2))}
        .cl-hero-copy{max-width:520px}.cl-hero h1{font-size:clamp(34px,3.6vw,48px);line-height:1.16;font-weight:600;color:#fff;letter-spacing:-.02em;margin:0 0 25px}
        .cl-hero h1:after{content:'';display:block;width:160px;height:2px;background:#fff;margin-top:20px}
        .cl-hero p{font-size:17px;line-height:1.75;color:rgba(255,255,255,.93);margin:0}
        .cl-hero-photo{position:absolute;inset:0 0 0 auto;width:53%}.cl-hero-photo:before{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,#1b4d28 0%,rgba(27,77,40,.7) 23%,rgba(27,77,40,.1) 90%)}
        .cl-eyebrow{display:block;font-size:12px;letter-spacing:.1em;text-transform:uppercase;font-weight:650;color:#386b48;margin-bottom:15px}
        .cl-steps{padding:85px 0 90px}.cl-heading{max-width:670px;margin:0 auto 48px;text-align:center}
        .cl-heading h2,.cl-detail h2,.cl-practical h2{font-size:clamp(27px,3vw,37px);font-weight:600;letter-spacing:-.025em;line-height:1.25;margin:0 0 15px}
        .cl-heading p,.cl-detail-copy p{color:#66736a;font-size:15px;line-height:1.75;margin:0}
        .cl-stage-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:25px}
        .cl-stage{padding:22px 10px 10px;border-top:1px solid #dbe5dc}.cl-stage-icon{display:grid;place-items:center;width:68px;height:68px;border-radius:50%;background:#eff4ee;color:#286244;margin-bottom:22px}
        .cl-index{display:block;font-size:11px;letter-spacing:.12em;color:#82958a;margin-bottom:10px}.cl-stage h3{font-size:17px;font-weight:600;line-height:1.4;margin:0 0 12px}.cl-stage p{font-size:14px;line-height:1.7;color:#68746a;margin:0}
        .cl-detail{padding:25px 0 95px}.cl-detail-grid{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:clamp(32px,5vw,75px)}
        .cl-detail-photo{position:relative;min-height:440px;overflow:hidden;border-radius:4px;background:#eaf0e9}.cl-detail-copy p{margin-bottom:18px}
        .cl-text-link{display:inline-flex;align-items:center;gap:8px;color:#275e39;font-size:14px;font-weight:650;text-decoration:none;border-bottom:1px solid #275e39;padding-bottom:5px;margin-top:12px}
        .cl-practical{background:#f7f9f5;padding:75px 0 90px}.cl-practical-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:30px}
        .cl-practical article{display:flex;gap:17px;padding-top:23px;border-top:1px solid #d4e2d6}.cl-practical article>svg{flex-shrink:0;color:#286244}
        .cl-practical h3{font-size:17px;font-weight:600;margin:0 0 9px}.cl-practical article p{color:#68746a;font-size:14px;line-height:1.7;margin:0}
        .cl-cta{background:#173f2c;color:#fff;padding:58px 0}.cl-cta-inner{display:flex;justify-content:space-between;align-items:center;gap:28px}
        .cl-cta .cl-eyebrow{color:#b8d8bd}.cl-cta h2{font-size:clamp(23px,2.5vw,32px);line-height:1.3;font-weight:550;color:#fff;margin:0;max-width:650px}
        .cl-button{display:inline-flex;align-items:center;gap:18px;white-space:nowrap;background:#fff;color:#173f2c;text-decoration:none;padding:15px 22px;font-size:13px;font-weight:650}.cl-button:hover{background:#e9f2e8}
        @media(max-width:950px){.cl-stage-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.cl-practical-grid{grid-template-columns:1fr 1fr}}
        @media(max-width:900px){.cl-hero-photo{width:100%;inset:0}.cl-hero-photo:before{background:rgba(22,78,34,.8)}.cl-hero-copy{max-width:620px}.cl-detail-grid{grid-template-columns:1fr}.cl-detail-photo{min-height:320px}}
        @media(max-width:650px){.cl-container{width:calc(100% - 36px)}.cl-hero{min-height:370px}.cl-hero-inner{padding:45px 22px}.cl-steps{padding:65px 0}.cl-stage-grid,.cl-practical-grid{grid-template-columns:1fr}.cl-detail{padding:15px 0 65px}.cl-practical{padding:60px 0}.cl-cta-inner{flex-direction:column;align-items:flex-start}}
      
        /* Compact internal hero */
        .cl-hero{min-height:270px;}
        .cl-hero-text,.cl-hero-inner{padding-top:30px;padding-bottom:30px;}
        .cl-hero-copy{gap:10px;}
        .cl-hero h1,.cl-h1{font-size:clamp(27px,2.8vw,36px);line-height:1.2;letter-spacing:-.02em;}
        .cl-hero h1::after,.cl-h1::after{width:75px;margin-top:12px;}
        .cl-hero-copy p,.cl-hero-copy .m-lead{font-size:14px;line-height:1.65;max-width:58ch;}
        .cl-hero-photo{width:54%;}
        @media(max-width:900px){.cl-hero{min-height:270px;}.cl-hero-photo{width:100%;}.cl-hero-text,.cl-hero-inner{padding-top:28px;padding-bottom:28px;}}
        @media(max-width:600px){.cl-hero{min-height:260px;}.cl-hero-copy p,.cl-hero-copy .m-lead{font-size:13px;}}
        /* Editorial hero reference: About V2, reduced by 10% */
        .cl-hero{min-height:396px;background:#18462c;color:#fff;display:flex;align-items:center;overflow:hidden;position:relative;}
        .cl-hero-inner,.cl-hero-text{padding-top:48px;padding-bottom:48px;}
        .cl-hero-photo{width:55%;}
        .cl-hero-photo:before,.cl-hero-photo:after{background:linear-gradient(90deg,#18462c 0%,rgba(24,70,44,.65) 22%,rgba(24,70,44,.05) 100%);}
        .cl-hero h1,.cl-h1{font-size:clamp(32px,3.5vw,47px);line-height:1.14;letter-spacing:-.035em;}
        .cl-hero-copy p,.cl-hero-copy .m-lead{font-size:15px;line-height:1.75;}
        @media(max-width:900px){.cl-hero{min-height:360px;}.cl-hero-photo{width:100%;}.cl-hero-photo:before,.cl-hero-photo:after{background:rgba(24,70,44,.78);}}
        @media(max-width:600px){.cl-hero{min-height:340px;}.cl-hero-inner,.cl-hero-text{padding-top:35px;padding-bottom:35px;}.cl-hero h1,.cl-h1{font-size:32px;}}

      `}
</style>
    </main>
  );
}
