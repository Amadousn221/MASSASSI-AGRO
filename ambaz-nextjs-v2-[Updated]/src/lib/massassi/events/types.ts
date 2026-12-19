/*
  Événements métier du site MASSASSI-AGRO.

  Un événement est émis APRÈS l'enregistrement réussi d'une action (jamais avant, jamais si l'enregistrement a échoué).
  Il ne transporte que le nécessaire : type, identifiant stable, référence, et les champs utiles aux notifications.
  Aucun secret, aucun coût, aucune marge. Les données personnelles (nom, e-mail, téléphone) ne vivent que dans
  `customer`, qui n'est lu que par les gestionnaires de notification, jamais écrit dans les journaux.
*/

export type EventType =
  | 'order.received' // commande reçue (« À confirmer »)
  | 'quote.requested' // demande de devis
  | 'booking.requested' // demande de réservation : AUCUN parcours aujourd'hui
  | 'contact.submitted' // formulaire de contact : AUCUN formulaire aujourd'hui (adresse e-mail affichée)
  | 'client.requested' // demande pour devenir client : AUCUN formulaire aujourd'hui (page d'information)
  | 'newsletter.subscribed' // inscription newsletter : formulaire en mailto, pas d'enregistrement
  | 'account.created' // création de compte : formulaire décoratif, pas de backend
  | 'order.status_changed' // changement de statut côté WooCommerce (à émettre depuis WordPress)
  | 'quote.status_changed'; // changement de statut côté WordPress (idem)

export type EventCustomer = { name?: string; company?: string; email?: string; phone?: string; profile?: string };

export type DomainEvent = {
  /** Identifiant stable et déterministe (`type:référence`) : sert de clé de déduplication des envois. */
  id: string;
  type: EventType;
  occurredAt: string; // ISO UTC
  ref?: string;
  customer?: EventCustomer;
  /** Champs métier utiles aux gabarits (total indicatif, retrait/livraison, date souhaitée…). Jamais de secret. */
  data: Record<string, string | number | boolean | null>;
  /** Consentement marketing explicite : requis pour toute synchronisation marketing (W4.3). */
  consent?: { marketing: boolean; at: string };
};

export const eventId = (type: EventType, ref: string) => `${type}:${ref}`;
