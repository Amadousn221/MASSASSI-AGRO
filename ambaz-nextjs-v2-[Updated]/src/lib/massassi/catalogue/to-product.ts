/*
  Adaptateur : fiche publique WordPress -> objet Product du gabarit de fiche produit (identique au catalogue historique).
  Aucune donnée inventée : pas de conditionnement, pas de variante, pas de prix tant que WordPress n'en valide pas.
  Un produit WordPress n'a jamais de variante achetable ici : le panier ne sait pas chiffrer un code WordPress,
  l'achat direct reste donc fermé et la demande de devis est l'action principale.
*/
import type { PublicCatalogueItem } from './types';

/* provisional : prix saisi dans WordPress (à confirmer) ; sinon relevé indicatif d'un site tiers (date renseignée). */
export type Indicative = { fcfa: number; unit: string; date?: string; provisional?: boolean };

const spaced = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');

/* Ramène le relevé à un prix au kg quand l'unité le permet (au kg, sachet ou botte de N g/kg) ; sinon garde l'unité relevée. */
export function indicativePerUnit(p: Indicative): { amount: number; unit: string; converted: boolean } {
  const u = p.unit.toLowerCase();
  const m = u.match(/(?:sachet|botte|pot)\s+de\s+(\d+(?:[.,]\d+)?)\s*(kg|kilo|g|gramme)/);
  if (m) {
    const n = parseFloat(m[1].replace(',', '.'));
    const kg = m[2].startsWith('k') ? n : n / 1000;
    if (kg > 0) return { amount: p.fcfa / kg, unit: 'kg', converted: kg !== 1 };
  }
  if (u === '') return { amount: p.fcfa, unit: '', converted: false };
  if (/\bkg\b|kilo/.test(u)) return { amount: p.fcfa, unit: 'kg', converted: false };
  const other = u.match(/par\s+(botte|bouquet|pot|sachet|pièce|piece)/);
  return { amount: p.fcfa, unit: other ? other[1].replace('piece', 'pièce') : p.unit.charAt(0).toLowerCase() + p.unit.slice(1), converted: false };
}

/* « 9 000 FCFA / kg » : relevé indicatif du marché, jamais un prix de vente MASSASSI. */
export function indicativeLabel(p: Indicative): string {
  const r = indicativePerUnit(p);
  return spaced(r.amount) + ' FCFA' + (r.unit ? ' / ' + r.unit : '');
}

/* Cartes boutique : montant « 9 000 FCFA » et ligne d'unité « Au kg » affichée sous le nom, comme le catalogue historique. */
export function indicativeParts(p: Indicative): { price: string; unit: string } {
  const r = indicativePerUnit(p);
  const unit = r.unit === '' ? '' : r.unit === 'kg' ? 'Au kg' : 'Par ' + r.unit;
  return { price: spaced(r.amount) + ' FCFA', unit };
}

/* Précise la conversion éventuelle : « relevé : 750 FCFA, vendu par sachet de 500 grammes ». */
export function indicativeNote(p: Indicative): string {
  return indicativePerUnit(p).converted ? 'Converti au kg depuis le relevé : ' + spaced(p.fcfa) + ' FCFA, ' + p.unit.charAt(0).toLowerCase() + p.unit.slice(1) + '. ' : '';
}

export function indicativeDate(p: Indicative): string {
  const [y, m, d] = (p.date ?? '').split('-');
  return d + '/' + m + '/' + y;
}

/* Le type de retour est structurellement celui de Product (types/product.ts) : vérifié à l'usage dans la fiche. */
export function catalogueItemToProduct(item: PublicCatalogueItem) {
  const category = item.categories[0]?.family || item.categories[0]?.name || 'Catalogue';
  return {
    id: `wp-${item.code}`,
    slug: item.code,
    name: item.name,
    vendor: 'MASSASSI-AGRO',
    price: 0,
    compareAtPrice: null as number | null,
    currency: 'XOF',
    images: item.image ? [{ id: `${item.code}-1`, src: item.image.url, alt: item.image.alt || item.name }] : [{ id: `${item.code}-ph`, src: '/massassi/products/placeholder.svg', alt: 'Photo à venir' }],
    variants: [] as never[],
    colors: [] as never[],
    sizes: [] as string[],
    category,
    tags: [] as string[],
    brand: 'MASSASSI-AGRO',
    availability: (item.route === 'none' ? 'out-of-stock' : 'in-stock') as 'in-stock' | 'out-of-stock',
    badge: null as null,
    description: item.summary,
    features: [] as string[],
    rating: 0,
    reviewCount: 0,
    reviews: [] as never[],
    relatedProducts: [] as string[],
    pairsWellWith: [] as string[],
    createdAt: '',
    sku: item.code,
    indicative: (item.listPrice ? { fcfa: item.listPrice.fcfa, unit: item.listPrice.unit, provisional: true } : item.indicativePrice) as Indicative | null,
    countdownEnd: null as string | null,
  };
}
