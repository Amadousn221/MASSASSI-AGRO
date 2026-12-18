import { HeroBreadcrumb } from '@/components/layout/HeroBreadcrumb';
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
      <section className="eng-hero m-on-dark" aria-labelledby="eng-title">
        <div className="eng-hero-text container-main">
          <div className="eng-hero-copy">
            <HeroBreadcrumb current="Nos engagements" parent={{label:'À propos',href:'/pages/about'}} />
            <h1 id="eng-title">Nos engagements</h1>
            <p>Nous facilitons les achats en gros des professionnels avec une attention particulière à la qualité des produits, à la clarté des conditions commerciales et à la vérification des disponibilités.</p>
          </div>
        </div>
        <div className="eng-hero-photo">
          <Image src="/massassi/editorial/fresh-produce-warehouse.webp" alt="Professionnels échangeant autour de caisses de fruits et légumes sur un marché de gros" fill priority sizes="(max-width: 900px) 100vw, 55vw" style={{objectFit:'cover',objectPosition:'55% 50%'}} />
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
        .eng-hero { position:relative; min-height:380px; overflow:hidden; background:#1b4d28; display:flex; align-items:center; color:#fff; }
        .eng-hero-text { position:relative; z-index:2; width:100%; max-width:none; margin-inline:0; padding-block:48px; }
        .eng-hero-copy { width:50%; display:flex; flex-direction:column; align-items:flex-start; gap:20px; padding-left:max(20px,calc((100vw - 1320px)/2)); padding-right:40px; }
        .eng-hero h1 { color:#fff; font-size:var(--m-fs-h1); font-weight:600; line-height:1.15; letter-spacing:-.01em; margin:0; max-width:20ch; }
        .eng-hero h1::after { content:''; display:block; width:160px; height:2px; margin-top:20px; background:#fff; }
        .eng-hero-copy p { color:rgba(255,255,255,.92); font-size:18px; line-height:1.65; margin:0; max-width:52ch; }
        .eng-hero-photo { position:absolute; inset:0 0 0 auto; width:50%; }
        .eng-hero-photo::before { content:''; position:absolute; inset:0; z-index:1; background:linear-gradient(90deg,#1b4d28 0%,rgba(27,77,40,.6) 18%,rgba(27,77,40,0) 55%),rgba(22,78,34,.25); }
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
        @media(max-width:900px) { .eng-hero { min-height:380px; } .eng-hero-text { padding-block:40px; } .eng-hero-copy { width:100%; padding:0 20px; } .eng-hero-photo { inset:0; width:100%; } .eng-hero-photo::before { background:rgba(22,78,34,.78); } }
        @media(max-width:560px) { .eng-container { width:calc(100% - 36px); } .eng-grid { grid-template-columns:1fr 1fr; gap:38px 14px; } .eng-item { padding:0; } .eng-icon { width:66px; height:66px; } .eng-item h3 { font-size:15px; } .eng-item p { font-size:13px; } .eng-values { padding:65px 0; } .eng-heading { margin-bottom:42px; } .eng-end-inner { flex-direction:column; align-items:flex-start; } }
        @media(max-width:370px) { .eng-grid { grid-template-columns:1fr; } }
      
        /* Compact internal hero */
        .eng-hero{min-height:270px;}
        .eng-hero-text,.eng-hero-inner{padding-top:30px;padding-bottom:30px;}
        .eng-hero-copy{gap:10px;}
        .eng-hero h1,.eng-h1{font-size:clamp(27px,2.8vw,36px);line-height:1.2;letter-spacing:-.02em;}
        .eng-hero h1::after,.eng-h1::after{width:75px;margin-top:12px;}
        .eng-hero-copy p,.eng-hero-copy .m-lead{font-size:14px;line-height:1.65;max-width:58ch;}
        .eng-hero-photo{width:54%;}
        @media(max-width:900px){.eng-hero{min-height:270px;}.eng-hero-photo{width:100%;}.eng-hero-text,.eng-hero-inner{padding-top:28px;padding-bottom:28px;}}
        @media(max-width:600px){.eng-hero{min-height:260px;}.eng-hero-copy p,.eng-hero-copy .m-lead{font-size:13px;}}
        /* Editorial hero reference: About V2, reduced by 10% */
        .eng-hero{min-height:396px;background:#18462c;color:#fff;display:flex;align-items:center;overflow:hidden;position:relative;}
        .eng-hero-inner,.eng-hero-text{padding-top:48px;padding-bottom:48px;}
        .eng-hero-photo{width:55%;}
        .eng-hero-photo:before,.eng-hero-photo:after{background:linear-gradient(90deg,#18462c 0%,rgba(24,70,44,.65) 22%,rgba(24,70,44,.05) 100%);}
        .eng-hero h1,.eng-h1{font-size:clamp(32px,3.5vw,47px);line-height:1.14;letter-spacing:-.035em;}
        .eng-hero-copy p,.eng-hero-copy .m-lead{font-size:15px;line-height:1.75;}
        @media(max-width:900px){.eng-hero{min-height:360px;}.eng-hero-photo{width:100%;}.eng-hero-photo:before,.eng-hero-photo:after{background:rgba(24,70,44,.78);}}
        @media(max-width:600px){.eng-hero{min-height:340px;}.eng-hero-inner,.eng-hero-text{padding-top:35px;padding-bottom:35px;}.eng-hero h1,.eng-h1{font-size:32px;}}

      `}
</style>
    </div>
  );
}
