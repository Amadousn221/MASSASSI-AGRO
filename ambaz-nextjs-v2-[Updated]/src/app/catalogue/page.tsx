import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { catalogueState, loadCatalogue, quoteHref } from '@/lib/massassi/catalogue/source';
import type { PublicCatalogueItem } from '@/lib/massassi/catalogue/types';
import { formatFcfa } from '@/lib/massassi/format';
import legacyMap from '@/data/catalogue-legacy-map.json';
import './catalogue.css';

/* Produits déjà vendus avec prix dans la boutique historique (products.json) : non répétés ici, pour éviter les doublons. */
const LEGACY_CODES = new Set<string>(Object.values(legacyMap));

/* Catalogue lu depuis WordPress. Invisible (404) tant que CATALOGUE_SOURCE n'est pas « wordpress » : activation après validation. */
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Catalogue fruits et légumes', robots: { index: false, follow: false } };

const packText = (i: PublicCatalogueItem) => i.pack.label || [i.pack.unit, i.pack.qty && i.pack.contentUnit ? `${i.pack.qty} ${i.pack.contentUnit}` : ''].filter(Boolean).join(' · ');

function ItemAction({ item }: { item: PublicCatalogueItem }) {
  if (item.route === 'order') return <Link className="cat-btn" href={`/catalogue/${item.code}`}>Voir et commander</Link>;
  if (item.route === 'quote') return <Link className="cat-btn is-secondary" href={quoteHref(item)}>Demander un devis</Link>;
  return <span className="cat-tag">Indisponible pour le moment</span>;
}

function ItemPrice({ item }: { item: PublicCatalogueItem }) {
  if (item.route === 'order' && item.priceFcfa !== null) return <p className="cat-price">{formatFcfa(item.priceFcfa)}{packText(item) ? <span className="cat-tag"> / {packText(item)}</span> : null}</p>;
  if (item.route === 'quote') return <p className="cat-tag">Prix sur demande</p>;
  return null;
}

export default async function CataloguePage() {
  const state = catalogueState();
  if (state === 'disabled') notFound();
  if (state === 'unconfigured') return <main className="cat"><div className="cat-state" role="status">Le catalogue est momentanément indisponible. Contactez-nous pour un devis.</div></main>;

  let items: PublicCatalogueItem[] = [];
  try {
    items = (await loadCatalogue()).items.filter((i) => !LEGACY_CODES.has(i.code));
  } catch {
    return <main className="cat"><div className="cat-state" role="alert">Le catalogue ne peut pas être chargé pour le moment. Réessayez dans quelques instants ou <Link href="/commande">demandez un devis</Link>.</div></main>;
  }
  if (items.length === 0) return <main className="cat"><h1>Catalogue</h1><div className="cat-state" role="status">Aucun produit n'est publié pour le moment. <Link href="/commande">Demander un devis</Link>.</div></main>;

  const groups = new Map<string, PublicCatalogueItem[]>();
  for (const it of items) {
    const key = it.categories[0]?.family || 'Autres produits';
    groups.set(key, [...(groups.get(key) ?? []), it]);
  }
  return (
    <main className="cat">
      <h1>Catalogue fruits et légumes</h1>
      <p className="cat-lead">Prix affichés uniquement lorsqu'ils sont validés. Pour les autres produits, demandez un devis : nous vous répondons avec un prix adapté à votre volume. Les produits déjà proposés avec prix en ligne sont dans la <Link href="/shop">boutique</Link>.</p>
      {[...groups.entries()].map(([family, list]) => (
        <section className="cat-group" key={family} aria-labelledby={`g-${family}`}>
          <h2 id={`g-${family}`}>{family}</h2>
          <ul className="cat-grid">
            {list.map((it) => (
              <li className="cat-item" key={it.code}>
                <Link className="cat-name" href={`/catalogue/${it.code}`}>{it.name}</Link>
                {it.categories[0]?.name ? <span className="cat-meta">{it.categories[0].name}</span> : null}
                <ItemPrice item={it} />
                <div className="cat-actions"><ItemAction item={it} /></div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
