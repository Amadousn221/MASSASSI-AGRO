/*
  Contrôle de compatibilité avant toute migration de products.json vers WordPress.
  Ne modifie rien : produit un rapport (produits historiques sans fiche, fiches non publiées, écarts de prix).
*/
import type { PublicCatalogueItem } from './types';

export type LegacyProduct = { id: string; name: string; variants: { id: string; size: string; price: number; available: boolean }[] };

export type CompatReport = {
  legacyCount: number;
  mapped: { legacyId: string; code: string; wordpressPublished: boolean; route: string | null; legacyPrices: number[]; wordpressPrice: number | null }[];
  withoutRecord: string[]; // produits historiques sans fiche WordPress : doivent rester dans products.json
  notPublished: string[]; // fiche WordPress existante mais pas (encore) publiée
  priceMismatch: string[]; // route « order » avec un prix absent des prix historiques
  safeToSwitch: boolean; // vrai seulement si tout est couvert et sans écart
};

export function checkCompatibility(legacy: LegacyProduct[], legacyMap: Record<string, string>, published: PublicCatalogueItem[]): CompatReport {
  const byCode = new Map(published.map((i) => [i.code, i]));
  const report: CompatReport = { legacyCount: legacy.length, mapped: [], withoutRecord: [], notPublished: [], priceMismatch: [], safeToSwitch: false };
  for (const p of legacy) {
    const code = legacyMap[p.id];
    if (!code) { report.withoutRecord.push(p.id); continue; }
    const item = byCode.get(code);
    const prices = p.variants.filter((v) => v.available).map((v) => v.price);
    report.mapped.push({ legacyId: p.id, code, wordpressPublished: Boolean(item), route: item?.route ?? null, legacyPrices: prices, wordpressPrice: item?.priceFcfa ?? null });
    if (!item) { report.notPublished.push(p.id); continue; }
    if (item.route === 'order' && item.priceFcfa !== null && !prices.includes(item.priceFcfa)) report.priceMismatch.push(p.id);
  }
  report.safeToSwitch = report.withoutRecord.length === 0 && report.notPublished.length === 0 && report.priceMismatch.length === 0;
  return report;
}
