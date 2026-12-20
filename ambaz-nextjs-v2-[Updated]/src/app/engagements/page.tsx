import { HeroBreadcrumb } from '@/components/layout/HeroBreadcrumb';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Engagements } from './Engagements';
import { Reveal } from '../pages/about-2/Reveal';
import '../pages/about-2/about-2.css';

export const metadata: Metadata = {
  title: 'Nos engagements',
  description: 'Informations claires, prix par conditionnement, disponibilités vérifiées : les engagements de MASSASSI-AGRO pour l’approvisionnement en fruits et légumes en gros des professionnels au Sénégal.',
  alternates: { canonical: '/engagements' },
};

const faq = [
  ['Comment les disponibilités sont-elles vérifiées ?', 'Après réception de votre commande, nous vérifions les disponibilités de chaque produit avant de vous confirmer les conditions.'],
  ['Les prix peuvent-ils changer ?', 'Oui. Les prix affichés sont mis à jour régulièrement et peuvent varier d’une semaine à l’autre. Vous les consultez avant de commander.'],
  ['Quel est le minimum de commande ?', 'Chaque produit se commande en conditionnement entier. Un montant minimum d’achat s’applique au panier pour passer commande.'],
  ['Qui s’occupe du transport ?', 'Vous enlevez avec votre transporteur, ou nous organisons le transport. Les frais sont à votre charge et précisés avant l’expédition.'],
  ['Puis-je demander un devis ?', 'Oui, pour un gros volume ou un besoin particulier. Décrivez produits, quantités et fréquence depuis le formulaire de commande : nous revenons vers vous.'],
  ['Fournissez-vous les particuliers ?', 'Non. Nous fournissons uniquement des professionnels : grossistes, détaillants, restaurants, hôtels et établissements professionnels.'],
] as const;

export default function EngagementsPage() {
  return (
    <div className="eng-page">
      <section className="eng-hero m-on-dark" aria-labelledby="eng-title">
        <div className="eng-hero-text container-main">
          <div className="eng-hero-copy">
            <HeroBreadcrumb current="Nos engagements" parent={{label:'À propos',href:'/pages/about-2'}} />
            <h1 id="eng-title">Nos engagements</h1>
            <p>Nous facilitons les achats en gros des professionnels avec une attention particulière à la qualité des produits, à la clarté des conditions commerciales et à la vérification des disponibilités.</p>
          </div>
        </div>
        <div className="eng-hero-photo">
          <Image src="/massassi/editorial/fresh-produce-warehouse.webp" alt="Professionnels échangeant autour de caisses de fruits et légumes sur un marché de gros" fill priority sizes="(max-width: 900px) 100vw, 55vw" style={{objectFit:'cover',objectPosition:'55% 50%'}} />
        </div>
      </section>


      <div className="a2">
        <section className="a2-who a2-wrap" aria-labelledby="eng-who-title">
          <Reveal className="a2-who-text">
            <h2 id="eng-who-title">Des engagements concrets pour vos achats en gros</h2>
            <p>MASSASSI-AGRO fournit en fruits et légumes les professionnels de la distribution et de la restauration. Nos engagements portent sur ce que nous tenons au quotidien, de la consultation des prix à la confirmation de votre commande.</p>
            <p>Notre objectif : un approvisionnement lisible, pour que vous sachiez ce que vous commandez et à quelles conditions.</p>
            <ul className="a2-bullets">
              <li><ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />Des informations claires avant la confirmation de commande</li>
              <li><ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />Des prix consultables par conditionnement, avant de commander</li>
              <li><ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />Des disponibilités vérifiées avant validation</li>
            </ul>
            <div className="a2-actions a2-who-actions">
              <Link href="/shop" className="a2-button">Voir les produits <ArrowUpRight size={14} aria-hidden="true" /></Link>
              <Link href="/pages/contact" className="a2-secondary">Nous contacter <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
          </Reveal>
          <Reveal className="a2-who-photo" delay={120}>
            <div><Image src="/massassi/editorial/wholesale-market.webp" alt="Marché de gros de fruits et légumes" fill sizes="(max-width: 850px) 100vw, 45vw" style={{ objectFit: 'cover' }} /></div>
          </Reveal>
        </section>

        <section className="a2-clients a2-wrap" aria-labelledby="eng-tabs-title">
          <Reveal className="a2-head">
            <h2 id="eng-tabs-title">Nos engagements en pratique</h2>
            <p>Choisissez un domaine pour voir ce que nous tenons envers nos clients professionnels.</p>
          </Reveal>
          <Engagements />
        </section>

        <section className="a2-cta" aria-labelledby="eng-cta-title">
          <Image src="/massassi/editorial/dakar-produce-warehouse.webp" alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} />
          <div className="a2-wrap a2-cta-inner">
            <h2 id="eng-cta-title">Un approvisionnement pensé pour les professionnels</h2>
            <p>Consultez les prix du catalogue, ou écrivez-nous pour un besoin particulier ou un gros volume.</p>
            <div className="a2-actions">
              <Link href="/shop" className="a2-button">Voir les produits <ArrowUpRight size={14} aria-hidden="true" /></Link>
              <Link href="/pages/contact" className="a2-secondary">Nous contacter <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>

        <section className="a2-faq" aria-labelledby="eng-faq-title">
          <div className="a2-wrap a2-faq-inner">
            <div className="a2-faq-head">
              <h2 id="eng-faq-title">Questions fréquentes</h2>
              <p>Les réponses essentielles sur nos engagements et nos conditions.</p>
              <Link href="/pages/contact" className="a2-link">Une autre question ? Nous contacter <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            <div className="a2-faq-list">
              {faq.map(([q, a]) => (
                <details key={q} name="eng-faq">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
      <style>{`
        .eng-page { color:#193629; background:#fff; }
        .eng-hero { position:relative; min-height:380px; overflow:hidden; background:#1b4d28; display:flex; align-items:center; color:#fff; }
        .eng-hero-text { position:relative; z-index:2; width:100%; max-width:none; margin-inline:0; padding-block:48px; }
        .eng-hero-copy { width:50%; display:flex; flex-direction:column; align-items:flex-start; gap:20px; padding-left:max(20px,calc((100vw - 1320px)/2)); padding-right:40px; }
        .eng-hero h1 { color:#fff; font-size:var(--m-fs-h1); font-weight:600; line-height:1.15; letter-spacing:-.01em; margin:0; max-width:20ch; }
        .eng-hero h1::after { content:''; display:block; width:160px; height:2px; margin-top:20px; background:#fff; }
        .eng-hero-copy p { color:rgba(255,255,255,.92); font-size:18px; line-height:1.65; margin:0; max-width:52ch; }
        .eng-hero-photo { position:absolute; inset:0 0 0 auto; width:50%; }
        .eng-hero-photo::before { content:''; position:absolute; inset:0; z-index:1; background:linear-gradient(90deg,#1b4d28 0%,rgba(27,77,40,.6) 18%,rgba(27,77,40,0) 55%),rgba(22,78,34,.25); }
        @media(max-width:900px) { .eng-hero { min-height:380px; } .eng-hero-text { padding-block:40px; } .eng-hero-copy { width:100%; padding:0 20px; } .eng-hero-photo { inset:0; width:100%; } .eng-hero-photo::before { background:rgba(22,78,34,.78); } }
      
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
