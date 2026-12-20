import { HeroBreadcrumb } from '@/components/layout/HeroBreadcrumb';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBasket, Package, UserRoundCheck, CreditCard, Truck, ArrowUpRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Devenir client | MASSASSI-AGRO',
  description: 'Découvrez comment commander des fruits et légumes en gros auprès de MASSASSI-AGRO au Sénégal.',
};

const advantages = [
  { Icon: ShoppingBasket, title: 'Commande directe', detail: 'Choisissez vos références et quantités en ligne.' },
  { Icon: Package, title: 'Achats en volume', detail: 'Des conditionnements adaptés aux professionnels.' },
  { Icon: UserRoundCheck, title: 'Suivi commercial', detail: 'Une confirmation après vérification des disponibilités.' },
];

const steps = [
  { title: 'Consultez les produits', text: 'Parcourez notre catalogue et les conditionnements proposés.' },
  { title: 'Composez votre commande', text: 'Sélectionnez les produits et les quantités adaptés à votre activité.' },
  { title: 'Transmettez vos coordonnées', text: 'Indiquez les informations nécessaires pour que nous puissions vous recontacter.' },
  { title: 'Recevez notre confirmation', text: 'Nous vérifions les disponibilités et précisons les conditions de votre commande.' },
];

export default function DevenirClientPage() {
  return (
    <main className="dc-page">
      <section className="dc-hero" aria-labelledby="dc-title">
        <div className="dc-hero-inner">
          <div className="dc-hero-copy">
            <HeroBreadcrumb current="Devenir client" parent={{label:'Nos services',href:'/services'}} />
            <h1 id="dc-title">Devenir client</h1>
            <p>Grossistes, revendeurs, commerçants, restaurants et hôtels : préparez vos achats de fruits et légumes en gros avec MASSASSI-AGRO.</p>
          </div>
        </div>
        <div className="dc-hero-photo">
          <Image src="/massassi/editorial/business-conversation.webp" alt="Professionnels au marché de gros de fruits et légumes" fill priority sizes="(max-width: 900px) 100vw, 55vw" style={{objectFit:'cover',objectPosition:'center'}} />
        </div>
      </section>

      <section className="dc-intro" aria-labelledby="dc-intro-title">
        <div className="dc-container">
          <div className="dc-heading">
            <span className="dc-eyebrow">Acheter avec MASSASSI-AGRO</span>
            <h2 id="dc-intro-title">Un parcours simple pour vos achats professionnels</h2>
            <p>Consultez les produits, composez votre commande et échangez avec notre équipe pour sa confirmation.</p>
          </div>
          <div className="dc-benefits">
            {advantages.map(({Icon,title,detail}) => (
              <article className="dc-benefit" key={title}>
                <span className="dc-benefit-icon"><Icon size={27} strokeWidth={1.6} aria-hidden="true" /></span>
                <div><h3>{title}</h3><p>{detail}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dc-process" aria-labelledby="dc-process-title">
        <div className="dc-container dc-process-grid">
          <div className="dc-process-photo">
            <Image src="/massassi/editorial/produce-delivery.webp" alt="Caisses de fruits et légumes destinées aux professionnels" fill sizes="(max-width: 850px) 100vw, 45vw" style={{objectFit:'cover'}} />
          </div>
          <div className="dc-process-content">
            <span className="dc-eyebrow">Comment ça marche</span>
            <h2 id="dc-process-title">Comment devenir client ?</h2>
            <p>Vous pouvez préparer une commande directement sur notre site. La disponibilité des produits est confirmée avant validation.</p>
            <ol className="dc-steps">
              {steps.map((step,index) => (
                <li key={step.title}><span className="dc-step-number">{index+1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>
              ))}
            </ol>
            <Link className="dc-text-link" href="/shop">Découvrir nos produits <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="dc-practical" aria-labelledby="dc-practical-title">
        <div className="dc-container">
          <h2 id="dc-practical-title">Informations pratiques</h2>
          <div className="dc-practical-grid">
            <article><CreditCard size={28} strokeWidth={1.5} aria-hidden="true" /><div><h3>Conditions de paiement</h3><p>Paiement à la livraison ou par Wave, selon les modalités confirmées lors de la validation de votre commande.</p></div></article>
            <article><Truck size={28} strokeWidth={1.5} aria-hidden="true" /><div><h3>Enlèvement ou livraison</h3><p>Vous pouvez utiliser votre propre transport ou demander une livraison organisée par MASSASSI-AGRO. Les frais de transport restent à votre charge et sont confirmés avant l’expédition.</p></div></article>
          </div>
        </div>
      </section>

      <section className="dc-cta">
        <div className="dc-container dc-cta-inner">
          <div><span className="dc-eyebrow">Prêt à commander ?</span><h2>Préparez votre prochain approvisionnement.</h2></div>
          <Link href="/shop" className="dc-button">Voir les produits <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
      <style>{`
        .dc-page{background:#fff;color:#193629}.dc-container{width:min(1160px,calc(100% - 48px));margin-inline:auto}
        .dc-hero{position:relative;display:flex;align-items:center;min-height:380px;background:#1b4d28;overflow:hidden;color:#fff}
        .dc-hero-inner{position:relative;z-index:2;width:100%;padding:55px max(28px,calc((100vw - 1320px)/2))}
        .dc-hero-copy{max-width:510px}.dc-hero h1{font-size:clamp(34px,3.6vw,48px);line-height:1.16;font-weight:600;color:#fff;letter-spacing:-.02em;margin:0 0 25px}
        .dc-hero h1:after{content:'';display:block;width:160px;height:2px;background:#fff;margin-top:20px}
        .dc-hero p{font-size:17px;line-height:1.75;color:rgba(255,255,255,.93);margin:0}
        .dc-hero-photo{position:absolute;inset:0 0 0 auto;width:53%}.dc-hero-photo:before{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,#1b4d28 0%,rgba(27,77,40,.7) 23%,rgba(27,77,40,.1) 90%)}
        .dc-eyebrow{display:block;font-size:12px;letter-spacing:.1em;text-transform:uppercase;font-weight:650;color:#386b48;margin-bottom:15px}
        .dc-intro{padding:85px 0 76px}.dc-heading{max-width:650px;margin:0 auto 45px;text-align:center}
        .dc-heading h2,.dc-process h2,.dc-practical h2{font-size:clamp(27px,3vw,37px);font-weight:600;letter-spacing:-.025em;line-height:1.25;margin:0 0 15px}
        .dc-heading p,.dc-process-content>p{color:#66736a;font-size:15px;line-height:1.75;margin:0}
        .dc-benefits{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
        .dc-benefit{display:flex;align-items:flex-start;gap:18px;padding:22px 10px;border-top:1px solid #dbe5dc}
        .dc-benefit-icon{display:grid;place-items:center;flex:0 0 66px;height:66px;border-radius:50%;background:#eff4ee;color:#286244}
        .dc-benefit h3,.dc-practical h3{font-size:17px;font-weight:600;margin:3px 0 8px}.dc-benefit p,.dc-practical p{font-size:14px;line-height:1.65;color:#68746a;margin:0}
        .dc-process{padding:55px 0 90px}.dc-process-grid{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:clamp(32px,5vw,75px)}
        .dc-process-photo{position:relative;min-height:460px;border-radius:4px;overflow:hidden;background:#eaf0e9}
        .dc-process-content>p{margin-bottom:25px}.dc-steps{padding:0;margin:0 0 28px;list-style:none}
        .dc-steps li{display:flex;align-items:flex-start;gap:15px;margin-bottom:19px}.dc-step-number{flex:0 0 28px;height:28px;display:grid;place-items:center;border-radius:50%;background:#1b4d28;color:#fff;font-size:13px;font-weight:650}
        .dc-steps h3{font-size:15px;font-weight:600;margin:0 0 5px}.dc-steps p{color:#68746a;font-size:14px;line-height:1.6;margin:0}
        .dc-text-link{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:650;color:#275e39;text-decoration:none;border-bottom:1px solid #275e39;padding-bottom:5px}
        .dc-practical{padding:72px 0 90px;background:#f7f9f5}.dc-practical h2{text-align:center;margin-bottom:42px}
        .dc-practical-grid{display:grid;grid-template-columns:1fr 1fr;gap:40px}.dc-practical article{display:flex;align-items:flex-start;gap:20px;padding-top:24px;border-top:1px solid #d4e2d6}.dc-practical article>svg{flex-shrink:0;color:#286244}
        .dc-cta{background:#173f2c;padding:58px 0;color:#fff}.dc-cta-inner{display:flex;justify-content:space-between;align-items:center;gap:28px}
        .dc-cta .dc-eyebrow{color:#b8d8bd}.dc-cta h2{font-size:clamp(23px,2.5vw,32px);line-height:1.3;font-weight:550;color:#fff;margin:0}
        .dc-button{display:inline-flex;align-items:center;gap:18px;white-space:nowrap;background:#fff;color:#173f2c;text-decoration:none;padding:15px 22px;font-size:13px;font-weight:650}.dc-button:hover{background:#e9f2e8}
        @media(max-width:900px){.dc-hero-photo{width:100%;inset:0}.dc-hero-photo:before{background:rgba(22,78,34,.8)}.dc-hero-copy{max-width:620px}.dc-benefits{gap:12px}.dc-benefit{flex-direction:column}.dc-process-grid{grid-template-columns:1fr}.dc-process-photo{min-height:330px}}
        @media(max-width:650px){.dc-container{width:calc(100% - 36px)}.dc-hero{min-height:370px}.dc-hero-inner{padding:45px 22px}.dc-benefits{grid-template-columns:1fr}.dc-benefit{flex-direction:row}.dc-intro{padding:65px 0 45px}.dc-process{padding:30px 0 65px}.dc-practical{padding:60px 0}.dc-practical-grid{grid-template-columns:1fr;gap:30px}.dc-cta-inner{flex-direction:column;align-items:flex-start}}
      
        /* Compact internal hero */
        .dc-hero{min-height:270px;}
        .dc-hero-text,.dc-hero-inner{padding-top:30px;padding-bottom:30px;}
        .dc-hero-copy{gap:10px;}
        .dc-hero h1,.dc-h1{font-size:clamp(27px,2.8vw,36px);line-height:1.2;letter-spacing:-.02em;}
        .dc-hero h1::after,.dc-h1::after{width:75px;margin-top:12px;}
        .dc-hero-copy p,.dc-hero-copy .m-lead{font-size:14px;line-height:1.65;max-width:58ch;}
        .dc-hero-photo{width:54%;}
        @media(max-width:900px){.dc-hero{min-height:270px;}.dc-hero-photo{width:100%;}.dc-hero-text,.dc-hero-inner{padding-top:28px;padding-bottom:28px;}}
        @media(max-width:600px){.dc-hero{min-height:260px;}.dc-hero-copy p,.dc-hero-copy .m-lead{font-size:13px;}}
        /* Editorial hero reference: About V2, reduced by 10% */
        .dc-hero{min-height:396px;background:#18462c;color:#fff;display:flex;align-items:center;overflow:hidden;position:relative;}
        .dc-hero-inner,.dc-hero-text{padding-top:48px;padding-bottom:48px;}
        .dc-hero-photo{width:55%;}
        .dc-hero-photo:before,.dc-hero-photo:after{background:linear-gradient(90deg,#18462c 0%,rgba(24,70,44,.65) 22%,rgba(24,70,44,.05) 100%);}
        .dc-hero h1,.dc-h1{font-size:clamp(32px,3.5vw,47px);line-height:1.14;letter-spacing:-.035em;}
        .dc-hero-copy p,.dc-hero-copy .m-lead{font-size:15px;line-height:1.75;}
        @media(max-width:900px){.dc-hero{min-height:360px;}.dc-hero-photo{width:100%;}.dc-hero-photo:before,.dc-hero-photo:after{background:rgba(24,70,44,.78);}}
        @media(max-width:600px){.dc-hero{min-height:340px;}.dc-hero-inner,.dc-hero-text{padding-top:35px;padding-bottom:35px;}.dc-hero h1,.dc-h1{font-size:32px;}}

      `}
</style>
    </main>
  );
}
