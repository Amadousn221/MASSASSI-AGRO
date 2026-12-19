/* Règles du checkout, partagées entre la page /checkout et la route /api/commandes. */

export const PROFILES = [
  ['grossiste', 'Grossiste ou revendeur'],
  ['restaurant', 'Restaurant'],
  ['hotel', 'Hôtel'],
  ['autre', 'Autre activité'],
] as const;

/* Les deux modalités validées. Les frais de transport sont à la charge du client et précisés avant l'expédition. */
export const FULFILMENTS = [
  ['retrait', 'Retrait par mes soins', 'Vous venez récupérer la commande avec votre transporteur, après confirmation.'],
  ['transport', 'Transport organisé par MASSASSI-AGRO', 'Nous organisons le transport à vos frais. Les frais vous sont précisés avant l’expédition.'],
] as const;

export type Fulfilment = (typeof FULFILMENTS)[number][0];

export const labelOf = (list: readonly (readonly string[])[], key: string) => list.find(([k]) => k === key)?.[1] ?? '';

export type CheckoutFields = {
  firstName: string;
  lastName: string;
  company: string;
  phone: string;
  email: string;
  profile: string;
  fulfilment: string;
  deliveryPlace: string;
  notes: string;
  acceptTerms: boolean;
};

export type CheckoutErrors = Partial<Record<keyof CheckoutFields | 'lines', string>>;

const digits = (s: string) => s.replace(/\D/g, '');

export function validateCheckout(f: CheckoutFields, lineCount: number): CheckoutErrors {
  const e: CheckoutErrors = {};
  const first = f.firstName.trim();
  const last = f.lastName.trim();
  const company = f.company.trim();
  const phone = f.phone.trim();
  const email = f.email.trim();
  const place = f.deliveryPlace.trim();

  if (first.length < 2) e.firstName = 'Indiquez votre prénom.';
  else if (first.length > 60) e.firstName = 'Le prénom est trop long : 60 caractères au maximum.';
  if (last.length < 2) e.lastName = 'Indiquez votre nom.';
  else if (last.length > 60) e.lastName = 'Le nom est trop long : 60 caractères au maximum.';

  if (company.length < 2) e.company = 'Indiquez le nom de votre société ou de votre commerce.';
  else if (company.length > 120) e.company = 'Le nom de la société est trop long : 120 caractères au maximum.';

  if (!phone) e.phone = 'Indiquez un numéro pour confirmer votre commande.';
  else if (!/^[\d\s+().-]+$/.test(phone)) e.phone = 'Utilisez uniquement des chiffres, des espaces et le signe +.';
  else if (digits(phone).length < 9 || digits(phone).length > 15)
    e.phone = 'Ce numéro semble incomplet. Exemple : 77 123 45 67 ou +221 77 123 45 67.';

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = 'Cette adresse e-mail n’est pas valide. Exemple : nom@societe.sn';
  if (email.length > 200) e.email = 'Cette adresse e-mail est trop longue.';

  if (!labelOf(PROFILES, f.profile)) e.profile = 'Choisissez votre activité.';
  if (!labelOf(FULFILMENTS, f.fulfilment)) e.fulfilment = 'Choisissez entre le retrait et le transport organisé.';

  if (f.fulfilment === 'transport') {
    if (place.length < 3) e.deliveryPlace = 'Indiquez le lieu de livraison (ville, quartier ou adresse).';
    else if (place.length > 300) e.deliveryPlace = 'Ce champ est limité à 300 caractères.';
  } else if (place.length > 300) e.deliveryPlace = 'Ce champ est limité à 300 caractères.';

  if (f.notes.length > 1000) e.notes = 'Les précisions sont limitées à 1 000 caractères.';
  if (!f.acceptTerms) e.acceptTerms = 'Acceptez les conditions de vente pour envoyer votre commande.';
  if (lineCount < 1) e.lines = 'Votre panier est vide.';
  return e;
}

export type CheckoutPayload = Omit<CheckoutFields, 'acceptTerms'> & {
  acceptTerms: boolean;
  couponCode?: string;
  /** Lignes du panier : le serveur reprend prix et libellés du catalogue, jamais du navigateur. */
  lines: { variantId: string; qty: number }[];
  /** Total affiché au client ; si le serveur calcule autre chose, la commande est refusée pour reconfirmation. */
  expectedTotal?: number;
  /** Identifie une tentative d'envoi : un double clic ou un nouvel essai ne crée qu'une commande. */
  idempotencyKey?: string;
  website?: string; // piège à robots, doit rester vide
  elapsed?: number; // ms passées sur le formulaire
};
