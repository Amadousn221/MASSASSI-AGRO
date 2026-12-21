import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { catalogueState, loadCatalogue, loadCatalogueItem, quoteHref } from '@/lib/massassi/catalogue/source';
import { catalogueItemToProduct } from '@/lib/massassi/catalogue/to-product';
import { catalogueToComplement, legacyToComplement, pickComplements, type ComplementItem } from '@/lib/massassi/complements';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { ProductDetailContent } from '@/features/products/components/ProductDetailContent';
import { formatPrice } from '@/utils/formatPrice';
import legacyMap from '@/data/catalogue-legacy-map.json';
import '../catalogue.css';

/* Fiche d'un produit du catalogue WordPress : même gabarit que les fiches de la boutique (/products/[slug]).
   Sans prix validé : « Prix sur demande », aucun achat direct, « Demander un devis » en action principale. */
export const dynamic = 'force-dynamic';
const baseMeta: Metadata = { title: 'Fiche produit', robots: { index: false, follow: false } };

/* Code WordPress -> identifiant historique (produits déjà vendus avec prix dans la boutique). */
const LEGACY_BY_CODE = new Map<string, string>(Object.entries(legacyMap as Record<string, string>).map(([id, code]) => [code, id]));

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  if (catalogueState() !== 'ready' || !/^MA-C-\d{3}$/.test(code)) return baseMeta;
  try {
    const item = await loadCatalogueItem(code);
    return item ? { title: item.name, description: item.summary || undefined, robots: { index: false, follow: false } } : baseMeta;
  } catch {
    return baseMeta;
  }
}

export default async function CatalogueItemPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (catalogueState() === 'disabled' || !/^MA-C-\d{3}$/.test(code)) notFound();

  /* Pas de doublon : un produit déjà vendu avec prix dans la boutique n'a qu'une seule fiche, celle de la boutique. */
  const legacyId = LEGACY_BY_CODE.get(code);
  const legacy = legacyId ? getAgroCatalog().find((p) => p.id === legacyId) : undefined;
  if (legacy) redirect(`/products/${legacy.slug}`);

  let item;
  let all: Awaited<ReturnType<typeof loadCatalogue>>['items'] = [];
  try {
    item = await loadCatalogueItem(code);
    if (item) all = (await loadCatalogue()).items;
  } catch {
    return <main className="cat"><Link className="cat-back" href="/catalogue">← Catalogue</Link><div className="cat-state" role="alert">Cette fiche ne peut pas être chargée pour le moment. Réessayez plus tard ou <Link href="/commande">demandez un devis</Link>.</div></main>;
  }
  if (!item) notFound();

  const family = item.categories[0]?.family ?? '';
  const candidates: ComplementItem[] = [
    ...all.filter((i) => !LEGACY_BY_CODE.has(i.code)).map((i) => catalogueToComplement(i, formatPrice)),
    ...getAgroCatalog().map((p) => legacyToComplement(p, formatPrice)),
  ];
  return (
    <ProductDetailContent
      slug={item.code}
      complements={pickComplements(item.code, family, candidates)}
      wp={{ product: catalogueItemToProduct(item), quoteHref: quoteHref(item), longDescription: item.description, imageCaption: item.image?.caption ?? '' }}
    />
  );
}
