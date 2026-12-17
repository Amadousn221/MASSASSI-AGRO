/* Règles de la demande de devis, partagées entre le formulaire et la route /api/devis. */

export const PROFILES = [
  ['grossiste', 'Grossiste ou revendeur'],
  ['restaurant', 'Restaurant'],
  ['hotel', 'Hôtel'],
  ['autre', 'Autre activité'],
] as const;

export const NEEDS = [
  ['ponctuel', 'Commande ponctuelle'],
  ['regulier', 'Approvisionnement régulier'],
  ['prix', 'Demande de prix'],
  ['autre', 'Autre demande'],
] as const;

export const labelOf = (list: readonly (readonly [string, string])[], key: string) =>
  list.find(([k]) => k === key)?.[1] ?? '';

export type QuoteFields = {
  name: string;
  company: string;
  phone: string;
  email: string;
  profile: string;
  need: string;
  other: string;
  message: string;
};

export type QuotePayload = QuoteFields & {
  lines: { variantId: string; qty: number }[];
  orderNote?: string;
  transportNote?: string;
  couponCode?: string;
  website?: string; // piège à robots, doit rester vide
  elapsed?: number; // ms passées sur le formulaire
};

export type FieldErrors = Partial<Record<keyof QuoteFields | 'products', string>>;

const digits = (s: string) => s.replace(/\D/g, '');

export function validateQuote(f: QuoteFields, _lineCount = 0): FieldErrors {
  const e: FieldErrors = {};
  const name = f.name.trim();
  const company = f.company.trim();
  const phone = f.phone.trim();
  const email = f.email.trim();

  if (name.length < 2) e.name = 'Indiquez votre nom.';
  else if (name.length > 80) e.name = 'Le nom est trop long : 80 caractères au maximum.';

  if (company.length < 2) e.company = 'Indiquez le nom de votre société ou de votre commerce.';
  else if (company.length > 120) e.company = 'Le nom de la société est trop long : 120 caractères au maximum.';

  if (!phone) e.phone = 'Indiquez un numéro pour confirmer votre commande.';
  else if (!/^[\d\s+().-]+$/.test(phone)) e.phone = 'Utilisez uniquement des chiffres, des espaces et le signe +.';
  else if (digits(phone).length < 9 || digits(phone).length > 15)
    e.phone = 'Ce numéro semble incomplet. Exemple : 77 123 45 67 ou +221 77 123 45 67.';

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    e.email = 'Cette adresse e-mail n’est pas valide. Exemple : nom@societe.sn';

  if (!labelOf(PROFILES, f.profile)) e.profile = 'Choisissez votre activité.';
  if (!labelOf(NEEDS, f.need)) e.need = 'Choisissez le type de demande.';


  if (f.other.length > 2000) e.other = 'Ce champ est limité à 2 000 caractères.';
  if (f.message.length > 2000) e.message = 'Le message est limité à 2 000 caractères.';
  return e;
}
