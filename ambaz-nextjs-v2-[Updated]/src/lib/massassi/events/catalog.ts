/*
  Catalogue des événements prévus et de leur état réel. Source de vérité du recensement demandé pour W4.
  « wired » = émis aujourd'hui par le code ; « needs_flow » = le parcours n'existe pas encore (rien à brancher) ;
  « wordpress_side » = à émettre depuis WordPress (le statut vit dans WordPress, pas dans Next.js).
  Chaque action pertinente prévoit : une notification interne ET une confirmation au client (sauf mention).
*/
import type { EventType } from './types';

export type EventSpec = {
  label: string;
  state: 'wired' | 'needs_flow' | 'wordpress_side';
  internal: boolean; // notification à l'équipe
  customer: boolean; // confirmation au client
  crm: boolean; // contact / entreprise / opportunité (W4.2)
  marketing: boolean; // exige un consentement explicite (W4.3)
  note: string;
};

export const EVENT_CATALOG: Record<EventType, EventSpec> = {
  'order.received': { label: 'Commande reçue', state: 'wired', internal: true, customer: true, crm: true, marketing: false, note: '/checkout -> /api/commandes ; confirmation client seulement si une adresse e-mail a été saisie.' },
  'quote.requested': { label: 'Demande de devis', state: 'wired', internal: true, customer: true, crm: true, marketing: false, note: '/commande -> /api/devis ; crée une opportunité commerciale (W4.2).' },
  'booking.requested': { label: 'Demande de réservation', state: 'needs_flow', internal: true, customer: true, crm: true, marketing: false, note: 'Aucun parcours de réservation sur le site : rien à brancher.' },
  'contact.submitted': { label: 'Formulaire de contact', state: 'needs_flow', internal: true, customer: true, crm: true, marketing: false, note: 'La page Contact affiche l’e-mail ; pas de formulaire. À créer avec un enregistrement WordPress avant tout envoi.' },
  'client.requested': { label: 'Demande pour devenir client', state: 'needs_flow', internal: true, customer: true, crm: true, marketing: false, note: 'La page « Devenir client » n’a pas de formulaire ; les entrées passent par le devis.' },
  'newsletter.subscribed': { label: 'Inscription newsletter', state: 'needs_flow', internal: false, customer: true, crm: true, marketing: true, note: 'Formulaire actuel = ouverture du client de messagerie (mailto). Double confirmation et consentement explicites requis (W4.3).' },
  'account.created': { label: 'Création de compte', state: 'needs_flow', internal: false, customer: true, crm: true, marketing: false, note: 'Pages connexion/inscription décoratives, sans authentification. Hors périmètre tant que le compte client n’est pas décidé.' },
  'order.status_changed': { label: 'Changement de statut d’une commande', state: 'wordpress_side', internal: false, customer: true, crm: true, marketing: false, note: 'Le statut est géré dans WooCommerce : l’événement sera émis par le plugin WordPress (hook de changement de statut).' },
  'quote.status_changed': { label: 'Changement de statut d’un devis', state: 'wordpress_side', internal: false, customer: true, crm: true, marketing: false, note: 'Statuts du devis gérés dans WordPress (phase 2).' },
};
