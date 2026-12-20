import { HeroBreadcrumb } from '@/components/layout/HeroBreadcrumb';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Building2, Store, UtensilsCrossed, UsersRound, PackageCheck, Truck } from 'lucide-react';
import { Reveal } from '../pages/about-2/Reveal';
import '../pages/about-2/about-2.css';

export const metadata: Metadata = {
  title: 'Nos clients | MASSASSI-AGRO',
  description: 'MASSASSI-AGRO accompagne les grossistes, revendeurs, commerçants, restaurants et hôtels dans leurs achats de fruits et légumes en gros au Sénégal.',
};

const clients = [
  {
    title: 'Grossistes & revendeurs',
    image: '/massassi/editorial/wholesale-customer.webp',
    alt: 'Professionnels au marché de gros de fruits et légumes',
    Icon: UsersRound,
    text: 'Des approvisionnements en volume pour alimenter vos circuits de revente.',
    examples: ['Grossistes alimentaires', 'Revendeurs de marchés', 'Distributeurs professionnels', 'Acheteurs en volume'],
  },
  {
    title: 'Commerces & détaillants',
    image: '/massassi/editorial/market-delivery.webp',
    alt: 'Étal de fruits et légumes sur un marché',
    Icon: Store,
    text: 'Une offre adaptée aux commerces qui renouvellent régulièrement leurs stocks.',
    examples: ['Épiceries et supérettes', 'Primeurs', 'Commerçants de marchés', 'Détaillants alimentaires'],
  },
  {
    title: 'Restauration & hôtellerie',
    image: '/massassi/editorial/produce-delivery.webp',
    alt: 'Caisses de produits frais destinées aux professionnels',
    Icon: UtensilsCrossed,
    text: 'Des achats de produits frais selon les besoins de votre activité.',
    examples: ['Restaurants', 'Hôtels', 'Traiteurs', 'Cuisines professionnelles'],
  },
];

const faq = [
  ['Qui peut commander chez MASSASSI-AGRO ?', 'Les professionnels : grossistes et revendeurs, commerces et détaillants, restaurants, hôtels, traiteurs et établissements professionnels.'],
  ['Puis-je commander en tant que particulier ?', 'Non. MASSASSI-AGRO fournit uniquement des professionnels, en gros, par sac, carton, caisse ou bouteille entiers.'],
  ['Comment devenir client ?', 'Présentez votre activité depuis la page Devenir client, ou passez directement une commande depuis le catalogue. Nous revenons vers vous.'],
  ['Y a-t-il un minimum de commande ?', 'Oui. Chaque produit se commande en conditionnement entier. Un montant minimum d’achat s’applique au panier pour passer commande.'],
  ['Puis-je commander régulièrement ?', 'Oui. Indiquez les produits, les quantités et la fréquence souhaitée dans votre demande. Nous revenons vers vous pour en convenir.'],
  ['Comment fonctionne le transport ?', 'Vous enlevez avec votre transporteur, ou nous organisons la livraison. Les frais sont à votre charge et précisés avant l’expédition.'],
  ['Puis-je demander un devis pour un gros volume ?', 'Oui. Décrivez produits, quantités et fréquence depuis le formulaire de commande : nous étudions les conditions avec vous.'],
] as const;

export default function NosClientsPage() {
  return (
    <main className="nc-page">
      <section className="nc-hero" aria-labelledby="nc-title">
        <div className="nc-hero-inner"><div className="nc-hero-copy">
          <HeroBreadcrumb current="Nos clients" parent={{label:'À propos',href:'/pages/about'}} />
            <h1 id="nc-title">Nos clients</h1>
          <p>Nous accompagnons les professionnels qui achètent des fruits et légumes en gros au Sénégal, avec une approche adaptée à leur activité et à leurs volumes.</p>
        </div></div>
        <div className="nc-hero-photo"><Image src="/massassi/editorial/wholesale-market.webp" alt="Échanges entre professionnels sur un marché de fruits et légumes" fill priority sizes="(max-width: 900px) 100vw, 55vw" style={{objectFit:'cover'}} /></div>
      </section>

      <div className="a2">
        <section className="a2-who a2-wrap" aria-labelledby="nc-who-title">
          <Reveal className="a2-who-text">
            <h2 id="nc-who-title">Des clients professionnels, des besoins en volume</h2>
            <p>MASSASSI-AGRO fournit en fruits et légumes les professionnels qui achètent en volume : grossistes et revendeurs, commerces et détaillants, restaurateurs et hôteliers.</p>
            <p>Chaque profil a son rythme d’approvisionnement. Nous vous aidons à composer une commande adaptée à votre activité, avec des conditionnements entiers et un montant minimum d’achat pour passer commande.</p>
            <ul className="a2-bullets">
              <li><ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />Grossistes et revendeurs : un approvisionnement en volume pour vos circuits de revente</li>
              <li><ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />Commerces et détaillants : un réassort pour vos étals et vos rayons</li>
              <li><ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />Restauration et hôtellerie : des produits pour vos cuisines</li>
            </ul>
            <div className="a2-actions a2-who-actions">
              <Link href="/shop" className="a2-button">Voir les produits <ArrowUpRight size={14} aria-hidden="true" /></Link>
              <Link href="/devenir-client" className="a2-secondary">Devenir client <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
          </Reveal>
          <Reveal className="a2-who-photo" delay={120}>
            <div><Image src="/massassi/editorial/fresh-produce-warehouse.webp" alt="Fruits et légumes conditionnés en caisses dans un entrepôt" fill sizes="(max-width: 850px) 100vw, 45vw" style={{ objectFit: 'cover' }} /></div>
          </Reveal>
        </section>
      </div>

      <section className="nc-segments" aria-labelledby="nc-segments-title">
        <div className="nc-container">
          <header className="nc-heading"><span className="nc-eyebrow">À qui nous nous adressons</span><h2 id="nc-segments-title">Des solutions pour chaque métier</h2><p>Grossistes, commerçants et acteurs de la restauration : nous facilitons la préparation de vos commandes de fruits et légumes en gros.</p></header>
          <div className="nc-cards">
            {clients.map(({title,image,alt,Icon,text,examples}) => (
              <article className="nc-card" key={title}>
                <div className="nc-card-image"><Image src={image} alt={alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1050px) 50vw, 33vw" style={{objectFit:'cover'}} /></div>
                <div className="nc-card-body"><span className="nc-card-icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true"/></span><h3>{title}</h3><p>{text}</p><ul>{examples.map(item=><li key={item}>{item}</li>)}</ul></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="nc-approach" aria-labelledby="nc-approach-title">
        <div className="nc-container nc-approach-grid">
          <div className="nc-approach-photo"><Image src="/massassi/editorial/produce-delivery.webp" alt="Produits frais en caisses pour l'approvisionnement professionnel" fill sizes="(max-width: 850px) 100vw, 45vw" style={{objectFit:'cover'}} /></div>
          <div className="nc-approach-copy">
            <span className="nc-eyebrow">Notre accompagnement</span>
            <h2 id="nc-approach-title">Un interlocuteur pour vos achats en gros</h2>
            <p>Vous sélectionnez les produits et les conditionnements adaptés à votre activité. MASSASSI-AGRO, votre fournisseur, vérifie les disponibilités avant de confirmer votre commande.</p>
            <div className="nc-feature"><PackageCheck size={25} strokeWidth={1.5} aria-hidden="true"/><div><h3>Commande adaptée à vos volumes</h3><p>Regroupez plusieurs références dans une même commande professionnelle.</p></div></div>
            <div className="nc-feature"><Truck size={25} strokeWidth={1.5} aria-hidden="true"/><div><h3>Deux options de transport</h3><p>Enlèvement avec votre propre transport ou livraison organisée par MASSASSI-AGRO. Les frais restent à votre charge.</p></div></div>
            <Link className="nc-text-link" href="/devenir-client">Comment devenir client <ArrowUpRight size={17} aria-hidden="true"/></Link>
          </div>
        </div>
      </section>

      <div className="a2 nc-cta-wrap">
        <section className="a2-cta" aria-labelledby="nc-cta-title">
          <Image src="/massassi/editorial/dakar-produce-warehouse.webp" alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} />
          <div className="a2-wrap a2-cta-inner">
            <h2 id="nc-cta-title">Parlons de votre approvisionnement</h2>
            <p>Consultez les prix du catalogue, ou écrivez-nous pour un besoin particulier ou un gros volume.</p>
            <div className="a2-actions">
              <Link href="/shop" className="a2-button">Voir les produits <ArrowUpRight size={14} aria-hidden="true" /></Link>
              <Link href="/pages/contact" className="a2-secondary">Nous contacter <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>
      </div>
      <div className="a2">
        <section className="a2-faq" aria-labelledby="nc-faq-title">
          <div className="a2-wrap a2-faq-inner">
            <div className="a2-faq-head">
              <h2 id="nc-faq-title">Questions fréquentes</h2>
              <p>Les réponses essentielles pour les professionnels qui souhaitent nous rejoindre.</p>
              <Link href="/pages/contact" className="a2-link">Une autre question ? Nous contacter <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            <div className="a2-faq-list">
              {faq.map(([q, a]) => (
                <details key={q} name="nc-faq">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
      <style>{`
        .nc-page{background:#fff;color:#193629}.nc-container{width:min(1160px,calc(100% - 48px));margin-inline:auto}
        .nc-hero{position:relative;display:flex;align-items:center;min-height:380px;background:#1b4d28;overflow:hidden;color:#fff}
        .nc-hero-inner{position:relative;z-index:2;width:100%;padding:55px max(28px,calc((100vw - 1320px)/2))}
        .nc-hero-copy{max-width:520px}.nc-hero h1{font-size:clamp(34px,3.6vw,48px);line-height:1.16;font-weight:600;color:#fff;letter-spacing:-.02em;margin:0 0 25px}
        .nc-hero h1:after{content:'';display:block;width:160px;height:2px;background:#fff;margin-top:20px}
        .nc-hero p{font-size:17px;line-height:1.75;color:rgba(255,255,255,.93);margin:0}
        .nc-hero-photo{position:absolute;inset:0 0 0 auto;width:53%}.nc-hero-photo:before{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,#1b4d28 0%,rgba(27,77,40,.7) 23%,rgba(27,77,40,.1) 90%)}
        .nc-eyebrow{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;font-weight:650;color:#386b48;margin-bottom:15px}
        .nc-segments{padding:85px 0 95px}.nc-heading{max-width:690px;margin:0 auto 50px;text-align:center}
        .nc-heading h2,.nc-approach h2{font-size:clamp(27px,3vw,39px);font-weight:550;letter-spacing:-.035em;line-height:1.23;margin:0 0 15px}
        .nc-heading p,.nc-approach-copy>p{color:#1c1c1c;font-size:14px;line-height:1.75;margin:0}
        .nc-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px}.nc-card{min-width:0}.nc-card-image{position:relative;height:225px;overflow:hidden;border-radius:4px;background:#eaf0e9}.nc-card-image img{transition:transform .3s ease}.nc-card:hover .nc-card-image img{transform:scale(1.035)}
        .nc-card-body{padding:24px 2px}.nc-card-icon{color:#2c6940}.nc-card h3{font-size:17px;font-weight:600;letter-spacing:-.01em;margin:10px 0 12px}.nc-card p{font-size:14px;color:#1c1c1c;line-height:1.7;min-height:68px;margin:0 0 18px}
        .nc-card ul{list-style:none;padding:0;margin:0}.nc-card li{position:relative;padding:0 0 9px 17px;font-size:13px;color:#1c1c1c}.nc-card li:before{content:'';position:absolute;left:0;top:9px;width:5px;height:5px;border-radius:50%;background:#80b595}
        .nc-approach{padding:35px 0 105px}.nc-approach-grid{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:clamp(32px,5vw,75px)}
        .nc-approach-photo{position:relative;min-height:440px;overflow:hidden;border-radius:4px;background:#eaf0e9}.nc-approach-copy>p{margin-bottom:25px}
        .nc-feature{display:flex;gap:17px;padding:16px 0;border-top:1px solid #dbe5dc}.nc-feature>svg{flex-shrink:0;color:#286244}.nc-feature h3{font-size:16px;font-weight:600;margin:0 0 6px}.nc-feature p{font-size:14px;color:#1c1c1c;line-height:1.65;margin:0}
        .nc-text-link{display:inline-flex;align-items:center;gap:8px;color:#275e39;font-size:13px;font-weight:650;text-decoration:none;border-bottom:1px solid #275e39;padding-bottom:5px;margin-top:18px}
        .nc-cta{background:#173f2c;color:#fff;padding:58px 0}.nc-cta-inner{display:flex;justify-content:space-between;align-items:center;gap:28px}.nc-cta .nc-eyebrow{color:#b8d8bd}.nc-cta h2{font-size:clamp(23px,2.5vw,32px);line-height:1.3;font-weight:550;color:#fff;margin:0;max-width:650px}
        .nc-button{display:inline-flex;align-items:center;gap:18px;white-space:nowrap;background:#fff;color:#173f2c;text-decoration:none;padding:15px 22px;font-size:13px;font-weight:650}.nc-button:hover{background:#e9f2e8}
        @media(max-width:900px){.nc-hero-photo{width:100%;inset:0}.nc-hero-photo:before{background:rgba(22,78,34,.8)}.nc-hero-copy{max-width:620px}.nc-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.nc-approach-grid{grid-template-columns:1fr}.nc-approach-photo{min-height:330px}}
        @media(max-width:650px){.nc-container{width:calc(100% - 36px)}.nc-hero{min-height:370px}.nc-hero-inner{padding:45px 22px}.nc-segments{padding:65px 0}.nc-cards{grid-template-columns:1fr}.nc-card p{min-height:0}.nc-approach{padding:15px 0 65px}.nc-cta-inner{flex-direction:column;align-items:flex-start}}
      
        /* Compact internal hero */
        .nc-hero{min-height:270px;}
        .nc-hero-text,.nc-hero-inner{padding-top:30px;padding-bottom:30px;}
        .nc-hero-copy{gap:10px;}
        .nc-hero h1,.nc-h1{font-size:clamp(27px,2.8vw,36px);line-height:1.2;letter-spacing:-.02em;}
        .nc-hero h1::after,.nc-h1::after{width:75px;margin-top:12px;}
        .nc-hero-copy p,.nc-hero-copy .m-lead{font-size:14px;line-height:1.65;max-width:58ch;}
        .nc-hero-photo{width:54%;}
        @media(max-width:900px){.nc-hero{min-height:270px;}.nc-hero-photo{width:100%;}.nc-hero-text,.nc-hero-inner{padding-top:28px;padding-bottom:28px;}}
        @media(max-width:600px){.nc-hero{min-height:260px;}.nc-hero-copy p,.nc-hero-copy .m-lead{font-size:13px;}}
        /* Editorial hero reference: About V2, reduced by 10% */
        .nc-hero{min-height:396px;background:#18462c;color:#fff;display:flex;align-items:center;overflow:hidden;position:relative;}
        .nc-hero-inner,.nc-hero-text{padding-top:48px;padding-bottom:48px;}
        .nc-hero-photo{width:55%;}
        .nc-hero-photo:before,.nc-hero-photo:after{background:linear-gradient(90deg,#18462c 0%,rgba(24,70,44,.65) 22%,rgba(24,70,44,.05) 100%);}
        .nc-hero h1,.nc-h1{font-size:clamp(32px,3.5vw,47px);line-height:1.14;letter-spacing:-.035em;}
        .nc-hero-copy p,.nc-hero-copy .m-lead{font-size:15px;line-height:1.75;}
        @media(max-width:900px){.nc-hero{min-height:360px;}.nc-hero-photo{width:100%;}.nc-hero-photo:before,.nc-hero-photo:after{background:rgba(24,70,44,.78);}}
        @media(max-width:600px){.nc-hero{min-height:340px;}.nc-hero-inner,.nc-hero-text{padding-top:35px;padding-bottom:35px;}.nc-hero h1,.nc-h1{font-size:32px;}}


        /* Section d'introduction : contenu réduit de 10 % */
        .nc-page .a2-who{padding:64px 0;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,3vw,40px)}
        .nc-page .a2-who h2{font-size:clamp(24px,2.6vw,32px)}
        .nc-page .a2-who-text p{font-size:14px;line-height:1.7;max-width:none;margin-bottom:11px}
        .nc-page .a2-bullets{gap:9px;max-width:none}
        .nc-page .a2-bullets li{font-size:13px}
        .nc-page .a2-who-actions{margin-top:20px}
        .nc-page .a2-who .a2-button,.nc-page .a2-who .a2-secondary{font-size:13px;padding-top:9px;padding-bottom:9px}
        .nc-page .a2-who-photo{min-height:288px}
        @media(max-width:850px){.nc-page .a2-who{padding:50px 0}.nc-page .a2-who-photo{min-height:0}}

        /* Section « Notre accompagnement » : version compacte (contenu inchangé) */
        .nc-page .nc-approach{padding:20px 0 64px}
        .nc-page .nc-approach-grid{gap:clamp(24px,3vw,40px);align-items:stretch}
        .nc-page .nc-approach-photo{min-height:0}
        .nc-page .nc-approach-copy{display:flex;flex-direction:column;justify-content:center}
        .nc-page .nc-approach .nc-eyebrow{font-size:11px;margin-bottom:10px}
        .nc-page .nc-approach h2{font-size:clamp(24px,2.6vw,32px);margin-bottom:10px}
        .nc-page .nc-approach-copy>p{font-size:14px;line-height:1.65;margin-bottom:16px}
        .nc-page .nc-feature{gap:13px;padding:11px 0}
        .nc-page .nc-feature>svg{width:21px;height:21px}
        .nc-page .nc-feature h3{font-size:17px;margin-bottom:3px}
        .nc-page .nc-feature p{font-size:13px;line-height:1.55}
        .nc-page .nc-text-link{font-size:13px;margin-top:10px;padding-bottom:4px}
        @media(max-width:900px){.nc-page .nc-approach-photo{min-height:240px}}

        /* Bandeau d'appel à l'action centré */
        .nc-page .a2-cta::after{background:rgba(15,45,29,.88)}
        .nc-page .a2-cta-inner{text-align:center}
        .nc-page .a2-cta h2,.nc-page .a2-cta p{margin-left:auto;margin-right:auto}
        .nc-page .a2-cta .a2-actions{justify-content:center}
      `}
</style>
    </main>
  );
}
