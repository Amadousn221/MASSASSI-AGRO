/* Montants en FCFA (XOF) par défaut, sans décimales : « 12 500 FCFA » (sigle collé).
   Les autres devises restent formatées avec 2 décimales. */
export function formatPrice(price: number, currency: string = 'XOF'): string {
  const digits = currency === 'XOF' ? 0 : 2;
  const out = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(price);
  return currency === 'XOF' ? out.replace(/[\s\u00a0\u202f]*F[\s\u00a0\u202f]*CFA/, '\u00a0FCFA') : out;
}
