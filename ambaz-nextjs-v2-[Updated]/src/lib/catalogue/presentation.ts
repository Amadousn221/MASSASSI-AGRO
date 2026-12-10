import type { Product } from '@/types/product';

export function formatXof(amount: number) {
  return new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(amount) + ' FCFA';
}
export function cataloguePriceLabel(product: Product) {
  const packages = product.catalogue?.packagings ?? [];
  const published = packages.filter(p => p.availability !== 'indisponible' && p.amountXof !== null).sort((a,b) => a.amountXof! - b.amountXof!);
  const first = published[0];
  return first?.amountXof != null ? formatXof(first.amountXof) + ' / ' + first.label : 'Tarif à confirmer';
}
