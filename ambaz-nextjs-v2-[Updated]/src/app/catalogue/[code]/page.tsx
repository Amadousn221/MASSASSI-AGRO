import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { catalogueState, loadCatalogueItem, quoteHref } from '@/lib/massassi/catalogue/source';
import { formatFcfa } from '@/lib/massassi/format';
import '../catalogue.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Fiche produit', robots: { index: false, follow: false } };

export default async function CatalogueItemPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (catalogueState() === 'disabled' || !/^MA-C-\d{3}$/.test(code)) notFound();
  let item;
  try {
    item = await loadCatalogueItem(code);
  } catch {
    return <main className="cat"><Link className="cat-back" href="/catalogue">← Catalogue</Link><div className="cat-state" role="alert">Cette fiche ne peut pas être chargée pour le moment. Réessayez plus tard ou <Link href="/commande">demandez un devis</Link>.</div></main>;
  }
  if (!item) notFound();
  const pack = item.pack.label || [item.pack.unit, item.pack.qty && item.pack.contentUnit ? `${item.pack.qty} ${item.pack.contentUnit}` : ''].filter(Boolean).join(' · ');
  return (
    <main className="cat">
      <Link className="cat-back" href="/catalogue">← Catalogue</Link>
      <h1>{item.name}</h1>
      {item.summary ? <p className="cat-lead">{item.summary}</p> : null}
      {item.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="cat-photo" src={item.image.url} alt={item.image.alt || item.name} width={item.image.width || undefined} height={item.image.height || undefined} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      ) : null}
      {item.categories[0] ? <p className="cat-meta">{item.categories.map((c) => c.name).join(' · ')}</p> : null}
      {item.route === 'order' && item.priceFcfa !== null ? (
        <p className="cat-price">{formatFcfa(item.priceFcfa)}{pack ? <span className="cat-tag"> / {pack}</span> : null}</p>
      ) : item.route === 'quote' ? (
        <p className="cat-price">Prix sur demande</p>
      ) : (
        <p className="cat-tag">Indisponible pour le moment</p>
      )}
      <dl className="cat-meta">
        {pack ? <><dt>Conditionnement</dt><dd>{pack}</dd></> : null}
        {item.minOrderQty ? <><dt>Quantité minimale</dt><dd>{item.minOrderQty}</dd></> : null}
        {item.origin ? <><dt>Origine</dt><dd>{item.origin}</dd></> : null}
        {item.availabilityNote ? <><dt>Disponibilité</dt><dd>{item.availabilityNote}</dd></> : null}
      </dl>
      {item.description ? <div className="cat-desc">{item.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}</div> : null}
      <div className="cat-actions">
        {item.route === 'order' ? (
          <p className="cat-tag">Pour commander, ajoutez ce produit depuis la <Link href="/">page d’accueil</Link> ou <Link href={quoteHref(item)}>demandez un devis</Link>.</p>
        ) : item.route === 'quote' ? (
          <Link className="cat-btn" href={quoteHref(item)}>Demander un devis</Link>
        ) : null}
      </div>
    </main>
  );
}
