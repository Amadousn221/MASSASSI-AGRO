import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Boxes, ClipboardCheck, Tag, Truck } from 'lucide-react';
import { HeroBreadcrumb } from '@/components/layout/HeroBreadcrumb';
import { siteContact } from '@/data/siteContact';
import { Reveal } from '../about-2/Reveal';
import '../about-2/about-2.css';
import './faq.css';

export const metadata: Metadata = {
  title: 'Questions fréquentes sur la vente en gros',
  description: 'Commande, prix, devis, paiement, transport, qualité et réclamations : les réponses de MASSASSI-AGRO aux professionnels qui achètent des fruits et légumes en gros au Sénégal.',
  alternates: { canonical: '/pages/faq', languages: { 'fr-SN': '/pages/faq', en: '/en/faq' } },
};

/* Éléments de réassurance : mêmes faits validés que la page À propos. */
const reassurance = [
  [Boxes, 'Vente en gros', 'Par sac, carton, caisse ou bouteille entiers, avec un montant minimum d’achat pour passer commande.'],
  [Tag, 'Prix affichés', 'Les prix sont consultables par conditionnement avant de commander.'],
  [ClipboardCheck, 'Disponibilités vérifiées', 'Nous contrôlons les disponibilités avant de confirmer votre commande.'],
  [Truck, 'Enlèvement ou livraison', 'Vous enlevez avec votre transporteur, ou nous organisons le transport à vos frais.'],
] as const;

type Item = { q: string; a: string; links?: [string, string][] };
type Theme = { id: string; label: string; title: string; intro: string; image: string; alt: string; items: Item[] };

/* Faits validés uniquement : vente en gros aux professionnels, minimum par produit et conditionnement, prix affichés
   par conditionnement et variables, disponibilités vérifiées avant confirmation, pas de paiement en ligne, transport
   à la charge de l’acheteur, réclamations selon la politique publiée. Aucun délai, zone, palier de prix ni moyen de
   paiement non validé. */
const themes: Theme[] = [
  {
    id: 'acheteurs',
    label: 'Acheteurs',
    title: 'Qui peut commander chez nous ?',
    intro: 'MASSASSI-AGRO fournit les professionnels, en gros.',
    image: '/massassi/editorial/wholesale-customer.webp',
    alt: 'Professionnels au marché de gros de fruits et légumes',
    items: [
      { q: 'Qui peut acheter chez MASSASSI-AGRO ?', a: 'Les professionnels : grossistes et revendeurs, commerces et détaillants, restaurants, hôtels, traiteurs et établissements professionnels.', links: [['Voir nos clients', '/nos-clients']] },
      { q: 'Puis-je commander en tant que particulier ?', a: 'Non. Nous fournissons uniquement des professionnels, en gros, par sac, carton, caisse ou bouteille entiers. Nous ne vendons ni au détail ni à l’unité.' },
      { q: 'Je suis professionnel : comment devenir client ?', a: 'Présentez votre activité depuis la page Devenir client, ou passez directement une commande depuis le catalogue. Nous revenons vers vous.', links: [['Devenir client', '/devenir-client']] },
      { q: 'J’achète pour mon restaurant ou mon hôtel : suis-je concerné ?', a: 'Oui. Les restaurants, hôtels, traiteurs et cuisines professionnelles font partie de nos clients, au même titre que les grossistes et les commerces.' },
    ],
  },
  {
    id: 'commandes',
    label: 'Commandes',
    title: 'Commandes et conditions d’achat',
    intro: 'Ce qui se passe entre votre panier et la confirmation.',
    image: '/massassi/editorial/market-delivery.webp',
    alt: 'Chargement de caisses de fruits et légumes',
    items: [
      { q: 'Comment passer une commande ?', a: 'Choisissez vos produits et vos quantités dans le catalogue, puis envoyez votre commande avec vos coordonnées. Nous vérifions les disponibilités et vous confirmons les conditions.', links: [['Voir les produits', '/shop']] },
      { q: 'Ma commande est-elle ferme dès que je l’envoie ?', a: 'Non. La liste préparée dans votre navigateur n’est pas une commande confirmée. La commande est validée une fois les disponibilités vérifiées et les conditions confirmées par notre équipe.' },
      { q: 'Quel est le minimum de commande ?', a: 'Chaque produit se commande en conditionnement entier. Un montant minimum d’achat s’applique au panier pour passer commande.' },
      { q: 'Que signifie « conditionnement entier » ?', a: 'Chaque produit se commande par sac, carton, caisse ou bouteille entiers, jamais à l’unité. Le conditionnement figure sur la fiche produit, à côté du prix.' },
      { q: 'Puis-je regrouper plusieurs produits dans une même commande ?', a: 'Oui. Une même commande professionnelle peut réunir plusieurs références. Chaque produit garde son conditionnement et son minimum.' },
      { q: 'Puis-je modifier ou annuler ma commande ?', a: 'Contactez-nous dès que possible. Nous vérifions l’état de préparation de la commande et les conditions déjà convenues avec vous.', links: [['Nous contacter', '/pages/contact']] },
      { q: 'Puis-je commander régulièrement ?', a: 'Oui. Indiquez les produits, les quantités et la fréquence souhaitée dans votre demande. Nous revenons vers vous pour en convenir.' },
    ],
  },
  {
    id: 'produits',
    label: 'Produits',
    title: 'Produits, fraîcheur et qualité',
    intro: 'Ce que vous trouvez au catalogue et comment bien le réceptionner.',
    image: '/massassi/editorial/colorful-produce.webp',
    alt: 'Fruits et légumes frais en caisses',
    items: [
      { q: 'Quels produits proposez-vous ?', a: 'Des fruits, des légumes, des céréales, du miel et des huiles. Chaque fiche produit indique le conditionnement et le prix.', links: [['Parcourir le catalogue', '/shop']] },
      { q: 'Comment la qualité des produits est-elle suivie ?', a: 'Nous portons une attention particulière à la qualité et aux caractéristiques des produits que nous fournissons. Les informations disponibles figurent sur chaque fiche produit.' },
      { q: 'Les produits sont-ils toujours disponibles ?', a: 'Les disponibilités évoluent. C’est pourquoi nous les vérifions pour chaque commande avant de la confirmer.' },
      { q: 'Comment conserver les produits après la remise ?', a: 'Les fruits et légumes sont sensibles au temps, à la chaleur et aux conditions de transport. Prévoyez un transport adapté et stockez les produits sans attendre, dans des conditions adaptées à chacun.' },
      { q: 'Que faire si un produit ne me convient pas à la remise ?', a: 'Vérifiez les produits et les quantités sur place et signalez immédiatement tout écart. Gardez des photos et la référence de commande.', links: [['Réclamations et remboursements', '#reclamations']] },
    ],
  },
  {
    id: 'prix',
    label: 'Prix et volumes',
    title: 'Prix, volumes et tarifs',
    intro: 'Des prix consultables avant de commander.',
    image: '/massassi/editorial/wholesale-produce-display.webp',
    alt: 'Étal de fruits et légumes en gros',
    items: [
      { q: 'Où consulter les prix ?', a: 'Sur le site, produit par produit, en francs CFA (FCFA) et par conditionnement : sac, carton, caisse ou bouteille.' },
      { q: 'Les prix peuvent-ils changer ?', a: 'Oui. Les prix sont mis à jour régulièrement et peuvent varier d’une semaine à l’autre, selon les disponibilités et les conditions du marché. Vous les consultez avant de commander.' },
      { q: 'Proposez-vous des tarifs dégressifs ?', a: 'Les prix du catalogue sont affichés par conditionnement et ne varient pas automatiquement selon la quantité. Pour un gros volume, demandez un devis : nous étudions les conditions avec vous.' },
      { q: 'Y a-t-il des promotions ?', a: 'Le catalogue n’affiche pas de promotions : le prix indiqué est le tarif en vigueur.' },
      { q: 'Le transport est-il compris dans le prix ?', a: 'Non. Le transport est à la charge de l’acheteur. Ses frais vous sont précisés avant l’expédition.' },
    ],
  },
  {
    id: 'devis',
    label: 'Devis',
    title: 'Demandes de devis',
    intro: 'Pour les gros volumes et les besoins particuliers.',
    image: '/massassi/editorial/supplier-at-work.webp',
    alt: 'Échange avec un client professionnel dans un entrepôt',
    items: [
      { q: 'Quand demander un devis ?', a: 'Pour un gros volume, un besoin particulier ou des commandes régulières. Pour une commande standard, le catalogue suffit.' },
      { q: 'Comment demander un devis ?', a: 'Depuis le formulaire de commande, avec les produits de votre panier ou en décrivant produits, quantités et fréquence. Nous revenons vers vous avec notre réponse.', links: [['Demander un devis', '/commande']] },
      { q: 'Que dois-je préciser dans ma demande ?', a: 'Les produits et conditionnements voulus, les quantités, la fréquence, vos coordonnées et votre localisation. Indiquez aussi si vous préférez enlever ou être livré.' },
      { q: 'Si mon besoin est urgent, que faire ?', a: 'Envoyez votre demande, puis appelez-nous pour nous la signaler. Nos numéros figurent sur la page Contact.', links: [['Page Contact', '/pages/contact']] },
    ],
  },
  {
    id: 'paiement',
    label: 'Paiement',
    title: 'Modalités de paiement',
    intro: 'Vous payez à la livraison ou par Wave.',
    image: '/massassi/editorial/supplier-portrait.webp',
    alt: 'Responsable de MASSASSI-AGRO',
    items: [
      { q: 'Puis-je payer en ligne ?', a: 'Oui, par Wave sur le site. Vous pouvez aussi payer à la livraison.' },
      { q: 'Comment régler ma commande ?', a: 'À la livraison ou par Wave. Les modalités vous sont confirmées lors de la validation de votre commande.' },
      { q: 'À quel moment connais-je les conditions définitives ?', a: 'À la confirmation. Elle précise les quantités retenues, le lieu de remise et les modalités de règlement.' },
    ],
  },
  {
    id: 'transport',
    label: 'Transport',
    title: 'Retrait, transport et livraison',
    intro: 'Deux façons de récupérer votre commande.',
    image: '/massassi/editorial/produce-delivery.webp',
    alt: 'Caisses de produits frais prêtes pour le transport',
    items: [
      { q: 'Comment récupérer ma commande ?', a: 'Vous enlevez la marchandise avec votre propre transporteur, ou nous organisons la livraison. Votre choix est précisé à la confirmation.', links: [['Commandes et livraisons', '/commandes-livraisons']] },
      { q: 'Qui paie le transport ?', a: 'L’acheteur, sauf accord différent confirmé pour sa commande. Les frais vous sont précisés avant l’expédition.' },
      { q: 'Où a lieu la remise des produits ?', a: 'À l’endroit convenu lors de la confirmation de commande.' },
      { q: 'Livrez-vous partout au Sénégal ?', a: 'Nous ne publions pas de liste de zones. Indiquez votre localisation dans votre demande : nous vous répondons avec les modalités possibles.' },
      { q: 'Que vérifier à la réception ?', a: 'Les produits et les quantités, au lieu de remise. En cas d’écart, signalez-le tout de suite à votre interlocuteur.' },
    ],
  },
  {
    id: 'reclamations',
    label: 'Réclamations',
    title: 'Réclamations et remboursements',
    intro: 'Un problème sur une commande confirmée ? Voici la marche à suivre.',
    image: '/massassi/editorial/citrus-packing.webp',
    alt: 'Contrôle de caisses d’agrumes avant remise',
    items: [
      { q: 'Les produits ne correspondent pas à ma commande : que faire ?', a: 'Signalez-le immédiatement à votre interlocuteur et conservez les éléments utiles : photos et référence de commande.' },
      { q: 'Comment faire une réclamation ?', a: 'Écrivez-nous ou appelez-nous en indiquant la référence de commande, les produits et quantités concernés et le problème constaté.', links: [[siteContact.email, `mailto:${siteContact.email}`], [siteContact.phone, `tel:${siteContact.phoneHref}`], [siteContact.phoneAlt, `tel:${siteContact.phoneAltHref}`]] },
      { q: 'Quelle suite est donnée à ma demande ?', a: 'Nous comparons votre signalement à la commande validée et aux éléments disponibles à la remise. Si un écart est confirmé, nous convenons avec vous de la suite : correction, remplacement, avoir ou remboursement, selon la situation et les conditions convenues.' },
      { q: 'Dois-je renvoyer les produits ?', a: 'Aucun retour physique ne doit être organisé sans échange préalable avec notre équipe sur le lieu et les modalités de reprise.' },
      { q: 'Un produit frais a un problème de qualité : comment réagir ?', a: 'Prévenez-nous dès que vous le constatez. Si possible, conservez les produits concernés dans des conditions adaptées et gardez des photos prises à la remise, ainsi que les informations sur le transport.' },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="fq-page">
      <section className="fq-hero m-on-dark" aria-labelledby="fq-title">
        <div className="fq-hero-text container-main">
          <div className="fq-hero-copy">
            <HeroBreadcrumb current="Questions fréquentes" />
            <h1 id="fq-title">Questions fréquentes</h1>
            <p>Commande, prix, devis, paiement, transport, qualité : les réponses aux questions que se posent les professionnels avant, pendant et après une commande.</p>
          </div>
        </div>
        <div className="fq-hero-photo">
          <Image src="/massassi/editorial/business-conversation.webp" alt="Échange commercial entre professionnels" fill priority sizes="(max-width: 900px) 100vw, 55vw" style={{ objectFit: 'cover' }} />
        </div>
      </section>

      <div className="a2">

        {themes.map((t, n) => (
          <section key={t.id} id={t.id} className={`fq-section${n % 2 ? ' is-flip' : ''}`} aria-labelledby={`fq-${t.id}-title`}>
            <div className="a2-wrap">
              <Reveal className="fq-head">
                <h2 id={`fq-${t.id}-title`}>{t.title}</h2>
                <p>{t.intro}</p>
              </Reveal>
              <div className="fq-grid">
                <Reveal className="a2-faq-list">
                  {t.items.map((it, i) => (
                    <details key={it.q} name={`fq-${t.id}`} open={n === 0 && i === 0}>
                      <summary>{it.q}</summary>
                      <p>{it.a}</p>
                      {it.links && (
                        <div className="fq-more">
                          {it.links.map(([label, href]) => (
                            href.startsWith('/') || href.startsWith('#')
                              ? <Link key={href} href={href}>{label}</Link>
                              : <a key={href} href={href}>{label}</a>
                          ))}
                        </div>
                      )}
                    </details>
                  ))}
                </Reveal>
                <Reveal className="fq-media" delay={100}>
                  <Image src={t.image} alt={t.alt} fill sizes="(max-width: 900px) 100vw, 45vw" style={{ objectFit: 'cover' }} />
                </Reveal>
              </div>
            </div>
          </section>
        ))}

        <section className="fq-reassure" aria-label="Nos engagements">
          <ul className="a2-wrap fq-reassure-list">
            {reassurance.map(([Icon, title, text]) => (
              <li key={title}>
                <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
                <div><h2>{title}</h2><p>{text}</p></div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
