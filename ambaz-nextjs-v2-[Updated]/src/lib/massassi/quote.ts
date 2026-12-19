/* Règles de la demande de devis, partagées entre le formulaire et la route /api/devis. */
import { FULFILMENTS, PROFILES, labelOf } from './checkout';

export { FULFILMENTS, PROFILES, labelOf };

export const NEEDS = [
  ['ponctuel', 'Commande ponctuelle'],
  ['regulier', 'Approvisionnement régulier'],
  ['prix', 'Demande de prix'],
  ['autre', 'Autre demande'],
] as const;

export type QuoteFields = {
  name: string;
  company: string;
  phone: string;
  email: string;
  profile: string;
  need: string;
  /** Retrait par le client ou transport organisé ; les frais sont à confirmer dans tous les cas. */
  fulfilment: string;
  /** Adresse ou zone de livraison : obligatoire seulement si le transport est demandé. */
  deliveryPlace: string;
  /** Date souhaitée, AAAA-MM-JJ, facultative. */
  desiredDate: string;
  /** Besoin hors catalogue : déclenche un traitement manuel. */
  other: string;
  message: string;
};

export type QuotePayload = QuoteFields & {
  lines: { variantId: string; qty: number }[];
  orderNote?: string;
  transportNote?: string;
  couponCode?: string;
  /** Identifie une tentative d'envoi : un double clic ou un nouvel essai ne crée qu'une demande. */
  idempotencyKey?: string;
  website?: string; // piège à robots, doit rester vide
  elapsed?: number; // ms passées sur le formulaire
};

export type FieldErrors = Partial<Record<keyof QuoteFields | 'products', string>>;

const digits = (s: string) => s.replace(/\D/g, '');

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/* `today` est injectable pour les tests. */
export function validateQuote(f: QuoteFields, _lineCount = 0, today = new Date()): FieldErrors {
  const e: FieldErrors = {};
  const name = f.name.trim();
  const company = f.company.trim();
  const phone = f.phone.trim();
  const email = f.email.trim();
  const place = f.deliveryPlace.trim();

  if (name.length < 2) e.name = 'Indiquez votre nom.';
  else if (name.length > 80) e.name = 'Le nom est trop long : 80 caractères au maximum.';

  if (company.length < 2) e.company = 'Indiquez le nom de votre société ou de votre commerce.';
  else if (company.length > 120) e.company = 'Le nom de la société est trop long : 120 caractères au maximum.';

  if (!phone) e.phone = 'Indiquez un numéro pour recevoir votre devis.';
  else if (!/^[\d\s+().-]+$/.test(phone)) e.phone = 'Utilisez uniquement des chiffres, des espaces et le signe +.';
  else if (digits(phone).length < 9 || digits(phone).length > 15)
    e.phone = 'Ce numéro semble incomplet. Exemple : 77 123 45 67 ou +221 77 123 45 67.';

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    e.email = 'Cette adresse e-mail n’est pas valide. Exemple : nom@societe.sn';
  else if (email.length > 200) e.email = 'Cette adresse e-mail est trop longue.';

  if (!labelOf(PROFILES, f.profile)) e.profile = 'Choisissez votre activité.';
  if (!labelOf(NEEDS, f.need)) e.need = 'Choisissez le type de demande.';
  if (!labelOf(FULFILMENTS, f.fulfilment)) e.fulfilment = 'Choisissez entre le retrait et le transport organisé.';

  if (f.fulfilment === 'transport' && place.length < 3) e.deliveryPlace = 'Indiquez la zone ou l’adresse de livraison.';
  else if (place.length > 300) e.deliveryPlace = 'Ce champ est limité à 300 caractères.';

  if (f.desiredDate) {
    const max = new Date(today.getTime() + 366 * 86_400_000);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.desiredDate) || Number.isNaN(Date.parse(f.desiredDate))) e.desiredDate = 'Indiquez une date valide.';
    else if (f.desiredDate < isoDay(today)) e.desiredDate = 'Cette date est déjà passée.';
    else if (f.desiredDate > isoDay(max)) e.desiredDate = 'Indiquez une date dans les douze prochains mois.';
  }

  if (f.other.length > 2000) e.other = 'Ce champ est limité à 2 000 caractères.';
  if (f.message.length > 2000) e.message = 'Le message est limité à 2 000 caractères.';
  return e;
}
