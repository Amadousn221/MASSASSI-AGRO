import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Boxes, ChevronRight, ClipboardCheck, PackageCheck, ShoppingBasket, ShieldCheck, Tag, Truck } from 'lucide-react';
import { Audiences } from './Audiences';
import { Reveal } from './Reveal';
import './about-2.css';

export const metadata: Metadata = {
  title: { absolute: 'À propos de MASSASSI-AGRO | Grossiste agricole à Dakar' },
  description: 'MASSASSI-AGRO vend des fruits et légumes en gros aux professionnels au Sénégal : grossistes, commerces, restaurants et hôtels.',
  alternates: { canonical: '/pages/about-2', languages: { 'fr-SN': '/pages/about-2', en: '/en/about' } },
};

/* Seuls des faits validés : vente en gros aux professionnels, minimum par produit, prix affichés,
   disponibilités vérifiées, transport à la charge du client. Aucun chiffre non calculé. */
const commitments = [
  [Boxes, 'Vente en gros', 'Par sac, carton, caisse ou bouteille entiers, jamais à l’unité. Un montant minimum d’achat s’applique au panier.'],
  [Tag, 'Prix affichés', 'Vous consultez les prix par conditionnement avant de commander. Ils sont mis à jour régulièrement.'],
  [ClipboardCheck, 'Disponibilités vérifiées', 'Nous contrôlons les disponibilités avant de confirmer votre commande.'],
  [Truck, 'Enlèvement ou livraison', 'Vous enlevez avec votre transporteur, ou nous organisons le transport. Les frais sont à votre charge.'],
] as const;

const faq = [
  ['Qui est MASSASSI-AGRO ?', 'Un fournisseur de fruits et légumes en gros basé à Dakar (G 49, rond-point Scat Urbam). Nous vendons directement aux professionnels : grossistes, commerces, restaurants et hôtels.'],
  ['Vendez-vous aux particuliers ?', 'Non. Nous vendons en gros, uniquement aux professionnels, par sac, carton, caisse ou bouteille entiers.'],
  ['Que trouve-t-on au catalogue ?', 'Des fruits, des légumes, des céréales, du miel et des huiles. Le conditionnement et le prix figurent sur chaque fiche produit.'],
  ['Comment commander ?', 'Choisissez vos produits et vos quantités, puis envoyez votre commande ou une demande de devis. Nous vérifions les disponibilités et vous confirmons les conditions.'],
  ['Qui s’occupe du transport ?', 'Vous enlevez avec votre transporteur, ou nous organisons le transport. Les frais sont à votre charge et précisés avant l’expédition.'],
  ['Comment devenir client ?', 'Présentez votre activité depuis la page Devenir client, ou passez directement une commande. Nous revenons vers vous.'],
] as const;

const flow = [
  [ShoppingBasket, 'Vous choisissez', 'Produits, conditionnements et quantités.'],
  [ShieldCheck, 'Nous confirmons', 'Disponibilités et conditions de la commande.'],
  [PackageCheck, 'Vous récupérez', 'Enlèvement ou livraison organisée.'],
] as const;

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

      <section className="a2-who a2-wrap" aria-labelledby="a2-who-title">
        <Reveal className="a2-who-text">
          <h2 id="a2-who-title">Un fournisseur de gros, basé à Dakar</h2>
          <p>MASSASSI-AGRO fournit en fruits et légumes les professionnels de la distribution et de la restauration : grossistes, détaillants, restaurateurs et hôteliers. Chaque produit se commande en conditionnement entier (sac, carton, caisse ou bouteille), avec un montant minimum d’achat pour passer commande.</p>
          <p>Notre objectif : simplifier l’approvisionnement en volume, pour que vous planifiez vos achats sans mauvaise surprise.</p>
          <ul className="a2-bullets">
            <li><ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />Une gamme complète : fruits, légumes, céréales, miel et huiles</li>
            <li><ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />Des tarifs par conditionnement, affichés avant commande et actualisés régulièrement</li>
            <li><ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />Des disponibilités confirmées avant chaque commande</li>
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

      <section className="a2-commit" aria-labelledby="a2-commit-title">
        <div className="a2-wrap">
          <Reveal className="a2-head">
            <h2 id="a2-commit-title">Ce que vous pouvez attendre de nous</h2>
            <p>Quatre règles simples, appliquées à chaque commande.</p>
          </Reveal>
          <ul className="a2-grid">
            {commitments.map(([Icon, title, text], i) => (
              <li key={title}>
                <Reveal delay={i * 70}>
                  <span className="a2-icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="a2-clients a2-wrap" aria-labelledby="a2-clients-title">
        <Reveal className="a2-head a2-head-row">
          <div>
            <h2 id="a2-clients-title">Les professionnels que nous servons</h2>
            <p>Choisissez votre activité pour voir comment nous travaillons avec elle.</p>
          </div>
          <Link href="/nos-clients" className="a2-link a2-link-quiet">Nos clients <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </Reveal>
        <Audiences />
      </section>

      <section className="a2-flow" aria-labelledby="a2-flow-title">
        <div className="a2-wrap">
          <Reveal className="a2-head a2-head-row">
            <div>
              <h2 id="a2-flow-title">Une commande en trois temps</h2>
              <p>Le détail du parcours et du transport est sur la page Commandes et livraisons.</p>
            </div>
            <Link href="/commandes-livraisons" className="a2-link">Commandes et livraisons <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </Reveal>
          <ol className="a2-road">
            {flow.map(([Icon, title, text], i) => (
              <li key={title} style={{ ['--i' as string]: i }}>
                <span className="a2-node"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="a2-cta" aria-labelledby="a2-cta-title">
        <Image src="/massassi/editorial/dakar-produce-warehouse.webp" alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} />
        <div className="a2-wrap a2-cta-inner">
          <h2 id="a2-cta-title">Parlons de votre approvisionnement</h2>
          <p>Consultez les prix du catalogue, ou écrivez-nous pour un besoin particulier ou un gros volume.</p>
          <div className="a2-actions">
            <Link href="/shop" className="a2-button">Voir les produits <ArrowUpRight size={14} aria-hidden="true" /></Link>
            <Link href="/pages/contact" className="a2-secondary">Nous contacter <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="a2-faq" aria-labelledby="a2-faq-title">
        <div className="a2-wrap a2-faq-inner">
          <div className="a2-faq-head">
            <h2 id="a2-faq-title">Questions fréquentes</h2>
            <p>Les réponses essentielles sur MASSASSI-AGRO et sa façon de travailler.</p>
            <Link href="/pages/contact" className="a2-link">Une autre question ? Nous contacter <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          <div className="a2-faq-list">
            {faq.map(([q, a]) => (
              <details key={q} name="a2-faq">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
