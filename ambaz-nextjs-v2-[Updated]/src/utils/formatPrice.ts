/* Montants en FCFA (XOF) par défaut, sans décimales : « 12 500 F CFA ».
   Les autres devises restent formatées avec 2 décimales. */
export function formatPrice(price: number, currency: string = 'XOF'): string {
  const digits = currency === 'XOF' ? 0 : 2;
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(price);
}
