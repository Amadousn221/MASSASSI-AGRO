import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BadgePercent, Boxes, Leaf, Truck, Wallet } from 'lucide-react';
import productsData from '@/data/products.json';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { formatFcfa } from '@/lib/massassi/format';
import { HomeProductCard } from '@/features/home/components/HomeProductCard';
import type { Product } from '@/types/product';
import legacyMap from '@/data/catalogue-legacy-map.json';
import { catalogueState, loadCatalogue } from '@/lib/massassi/catalogue/source';
import { catalogueItemToProduct } from '@/lib/massassi/catalogue/to-product';
import { OrderJourney } from './OrderJourney';
import { FaqTabs } from './FaqTabs';
import { NewsletterForm } from './NewsletterForm';
import { CatsList } from './CatsList';
import { OffersSlider } from './OffersSlider';
import './accueil-officielle.css';

export const metadata: Metadata = {
  title: 'Accueil officielle (recette)',
  description: 'Fruits et légumes en gros pour les professionnels au Sénégal : consultez les prix, commandez directement ou demandez un devis.',
  robots: { index: false, follow: false },
};

/* Seules les promotions réellement présentes dans les données (compareAtPrice > price) sont mises en avant.
   Le catalogue n'en contient aucune aujourd'hui : la section s'intitule alors « Prix de la semaine ». */
type RawVariant = { id: string; price: number; compareAtPrice: number | null; available: boolean };
type RawProduct = { id: string; variants: RawVariant[] };
const rawById = new Map((productsData as unknown as RawProduct[]).map((p) => [p.id, p]));

/* Réassurance : seul endroit de la page où ces quatre points sont écrits. */
const assurances = [
  [Truck, 'Livraison', 'Retrait sur place ou livraison.'],
  [Boxes, 'Vente en gros', 'Achat en volume, minimum requis.'],
  [Leaf, 'Fraîcheur et qualité', 'Des conditions de conservation adaptées.'],
  [BadgePercent, 'Prix compétitifs', 'Conditions étudiées selon vos volumes, sur devis.'],
] as const;

/* Seul emplacement des minimums, du paiement et du transport. */
const conditions = [
  [Boxes, 'Minimum d’achat', 'Un montant minimum d’achat s’applique au panier pour passer commande.'],
  [Wallet, 'Paiement', 'Vous payez à la livraison ou par Wave. Les modalités sont confirmées à la validation de la commande.'],
  [Truck, 'Transport', 'À la charge du client : enlèvement avec votre transporteur, ou transport organisé par MASSASSI-AGRO à vos frais, précisés avant l’expédition.'],
] as const;

/* Catégories du catalogue WordPress (même regroupement que la boutique). Indisponible : la grille reste celle du catalogue historique. */
async function wordpressCategories(legacyIds: string[]): Promise<{ name: string; count: number; image: string | null }[]> {
  if (catalogueState() !== 'ready') return [];
  try {
    const inShop = new Set(legacyIds.map((id) => (legacyMap as Record<string, string>)[id]).filter(Boolean));
    const c = await loadCatalogue();
    const map = new Map<string, { name: string; count: number; image: string | null }>();
    for (const i of c.items) {
      if (inShop.has(i.code)) continue;
      const p = catalogueItemToProduct(i);
      const cur = map.get(p.category) ?? { name: p.category, count: 0, image: null };
      cur.count += 1;
      if (!cur.image && i.image) cur.image = i.image.url;
      map.set(p.category, cur);
    }
    return Array.from(map.values());
  } catch (e) {
    console.error("[accueil] categories WordPress indisponibles", e);
    return [];
  }
}

export const revalidate = 300;

export default async function HomeOfficielle() {
  const catalog = getAgroCatalog();

  /* Même sélection et même carte produit que la V3 (HomeProductCard : aperçu rapide avec conditionnement et quantité). */
  const products = productsData as unknown as Product[];
  const isPromo = (id: string) => rawById.get(id)?.variants.some((v) => v.available && v.compareAtPrice && v.compareAtPrice > v.price);
  const promoIds = catalog.filter((c) => isPromo(c.id)).map((c) => c.id);
  const hasPromo = promoIds.length > 0;
  const offerIds = (hasPromo ? promoIds : catalog.map((c) => c.id)).slice(0, 10);
  const offers = offerIds.flatMap((id) => {
    const item = products.find((x) => x.id === id);
    return item ? [item] : [];
  });

  /* Visuels PNG détourés (fond transparent) tirés des photos produit existantes ; repli sur la photo du premier produit. */
  const categoryPng: Record<string, string> = {
    'Légumes': '/massassi/categories/legumes.png',
    Fruits: '/massassi/categories/fruits.png',
    'Céréales': '/massassi/categories/cereales.png',
    'Miel et huiles': '/massassi/categories/miel-huiles.png',
  };
  const historic = Array.from(
    catalog.reduce((map, p) => {
      const cur = map.get(p.category) ?? { name: p.category, image: categoryPng[p.category] ?? p.image, alt: p.alt, count: 0, from: Infinity };
      cur.count += 1;
      cur.from = Math.min(cur.from, ...p.variants.map((v) => v.price));
      map.set(p.category, cur);
      return map;
    }, new Map<string, { name: string; image: string; alt: string; count: number; from: number }>()).values(),
  );

  const wp = await wordpressCategories(catalog.map((c) => c.id));
  const merged = new Map<string, { name: string; image: string; alt: string; count: number; photo: boolean }>();
  for (const h of historic) merged.set(h.name, { name: h.name, image: h.image, alt: h.alt, count: h.count, photo: false });
  for (const w of wp) {
    const cur = merged.get(w.name);
    if (cur) cur.count += w.count;
    else if (w.count > 0) merged.set(w.name, { name: w.name, image: w.image ?? '/massassi/products/placeholder.svg', alt: w.name, count: w.count, photo: Boolean(w.image) });
  }
  const categories = Array.from(merged.values());

  return (
    <div className="ho">
      <section className="ho-hero" aria-labelledby="ho-hero-title">
        <div className="ho-hero-photo">
          <Image src="/massassi/hero/massassi-hero-legumes-frais.webp" alt="Fruits et légumes frais en gros" fill priority sizes="(max-width: 850px) 100vw, 56vw" style={{ objectFit: 'cover' }} />
        </div>
        <div className="ho-wrap ho-hero-inner">
          <div className="ho-hero-copy">
            <span className="ho-eyebrow ho-light">MASSASSI-AGRO · Achats professionnels au Sénégal</span>
            <h1 id="ho-hero-title">Grossiste fruits et légumes<br /><em>pour les professionnels</em></h1>
            <p>Fruits et légumes en gros pour les professionnels. Consultez les prix, composez votre panier et transmettez votre commande directement.</p>
            <div className="ho-actions">
              <Link className="ho-button" href="#selection">Consulter les prix <ArrowUpRight size={17} /></Link>
              <Link className="ho-secondary" href="/commande">Demander un devis <ArrowRight size={16} /></Link>
            </div>
          </div>
        </div>
      </section>

      <div className="ho-wrap">
        <ul className="ho-assure" aria-label="Nos engagements">
          {assurances.map(([Icon, title, text]) => (
            <li key={title}>
              <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
              <span><strong>{title}</strong>{text}</span>
            </li>
          ))}
        </ul>
      </div>

      <section className="ho-offers ho-wrap" id="selection" aria-labelledby="ho-offers-title">
        <div className="ho-heading">
          <div>
            <h2 id="ho-offers-title">Les prix de la semaine</h2>
            <p>Retrouvez notre sélection de produits aux prix du marché, actualisés selon l’offre, la demande et les disponibilités.</p>
          </div>
          <Link href="/shop" className="ho-link">Voir tous les produits <ArrowUpRight size={16} /></Link>
        </div>
        <OffersSlider>
          {offers.map((product, i) => (
            <div key={product.id} className="ho-product">
              <HomeProductCard product={product} index={i} showCountdown={false} showScrollText={false} />
            </div>
          ))}
        </OffersSlider>
      </section>

      <section className="ho-cats" id="categories" aria-labelledby="ho-cats-title">
        <div className="ho-wrap">
          <div className="ho-heading">
            <div>
              <h2 id="ho-cats-title">Tout pour votre approvisionnement.</h2>
              <p>Explorez nos différentes gammes de produits et commandez selon les besoins de votre activité.</p>
            </div>
          </div>
          <CatsList>
            {categories.map((c, i) => (
              <li key={c.name} style={{ ['--i' as string]: i }}>
                <Link href={`/shop?category=${encodeURIComponent(c.name)}`}>
                  <span className={`ho-cat-img${c.photo ? ' is-photo' : ''}`}>{c.photo ? <img src={c.image} alt={c.alt} loading="lazy" /> : <Image src={c.image} alt={c.alt} fill sizes="(max-width: 550px) 72vw, (max-width: 1000px) 42vw, 270px" />}</span>
                  <span className="ho-cat-text">
                    <strong>{c.name}</strong>
                    <small>{c.count} produit{c.count > 1 ? 's' : ''}</small>
                  </span>
                  </Link>
              </li>
            ))}
          </CatsList>
        </div>
      </section>

      <section className="ho-process" id="commander" aria-labelledby="ho-process-title">
        <div className="ho-wrap">
        <div className="ho-heading">
          <div>
            <h2 id="ho-process-title">Commander, ou demander un devis.</h2>
            <p>La commande directe est le parcours habituel. Le devis est prévu pour les gros volumes et les besoins particuliers.</p>
          </div>
        </div>
        <OrderJourney />
        </div>
      </section>

      <section className="ho-cta" aria-labelledby="ho-cta-title">
        <Image src="/massassi/editorial/wholesale-produce-display.webp" alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} />
        <div className="ho-wrap ho-cta-inner">
          <h2 id="ho-cta-title">Commandez en gros, simplement.</h2>
          <p>Consultez les prix du catalogue et passez commande, ou décrivez votre besoin dans une demande de devis.</p>
          <div className="ho-actions">
            <Link href="/shop" className="ho-button">Voir les produits <ArrowUpRight size={14} /></Link>
            <Link href="/commande" className="ho-secondary">Demander un devis <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      <section className="ho-conditions" aria-labelledby="ho-cond-title">
        <div className="ho-wrap">
          <div className="ho-heading">
            <div>
              <h2 id="ho-cond-title">Avant de commander.</h2>
              <p>L’essentiel pour organiser vos achats professionnels.</p>
            </div>
            <Link href="/commandes-livraisons" className="ho-link">Commandes et livraisons <ArrowUpRight size={16} /></Link>
          </div>
          <ul className="ho-cond">
            {conditions.map(([Icon, title, text]) => (
              <li key={title}>
                <span className="ho-cond-icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ho-faq ho-wrap" aria-labelledby="ho-faq-title">
        <div className="ho-faq-intro">
          <h2 id="ho-faq-title">Questions fréquentes.</h2>
          <p>Une autre question ? Notre équipe vous répond.</p>
          <Link href="/pages/contact" className="ho-link">Nous contacter <ArrowUpRight size={16} /></Link>
        </div>
        <FaqTabs />
      </section>

      <section className="ho-news ho-wrap" aria-labelledby="ho-news-title">
        <div className="ho-news-copy">
          <h2 id="ho-news-title">Les prix de la semaine, directement dans votre boîte mail.</h2>
          <p>Prix du catalogue, disponibilités et nouveautés produits : l’essentiel pour préparer vos achats.</p>
        </div>
        <NewsletterForm />
      </section>
    </div>
  );
}
