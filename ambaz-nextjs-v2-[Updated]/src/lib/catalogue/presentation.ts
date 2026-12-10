import type { Product } from '@/types/product';

export function formatXof(amount: number) {
  return new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(amount) + ' FCFA';
}
export function cataloguePriceLabel(product: Product) {
  const packages = product.catalogue?.packagings ?? [];
  const prices = packages.filter(p => p.availability !== 'indisponible' && p.amountXof !== null).map(p => p.amountXof!);
  if (!prices.length) return 'Tarif à confirmer';
  return (packages.length > 1 ? 'Dès ' : '') + formatXof(Math.min(...prices));
}
