/*
  Correspondance événement -> notifications Brevo (interne / client). PRÉPARATION : aucun appel réseau ici.
  Une entrée n'est exécutée que si le gabarit correspondant est configuré (identifiant fourni par le PO) :
  sinon la notification est « ignorée, gabarit manquant » — jamais un envoi improvisé.
  Règles : la confirmation client n'existe que si une adresse e-mail a été saisie ; jamais de coût ni de marge ;
  les prix sont présentés comme INDICATIFS tant que W5 n'est pas validé.
*/
import type { DomainEvent, EventType } from '../events/types';
import type { BrevoConfig, TemplateKey } from './config';

export type Audience = 'internal' | 'customer';
export type NotificationSpec = { audience: Audience; template: TemplateKey };

export const NOTIFICATIONS: Partial<Record<EventType, NotificationSpec[]>> = {
  'order.received': [{ audience: 'internal', template: 'ORDER_RECEIVED_INTERNAL' }, { audience: 'customer', template: 'ORDER_RECEIVED_CUSTOMER' }],
  'quote.requested': [{ audience: 'internal', template: 'QUOTE_REQUESTED_INTERNAL' }, { audience: 'customer', template: 'QUOTE_REQUESTED_CUSTOMER' }],
  'order.status_changed': [{ audience: 'customer', template: 'ORDER_STATUS_CHANGED_CUSTOMER' }],
  'quote.status_changed': [{ audience: 'customer', template: 'QUOTE_STATUS_CHANGED_CUSTOMER' }],
  'contact.submitted': [{ audience: 'internal', template: 'CONTACT_SUBMITTED_INTERNAL' }, { audience: 'customer', template: 'CONTACT_SUBMITTED_CUSTOMER' }],
  'client.requested': [{ audience: 'internal', template: 'CLIENT_REQUESTED_INTERNAL' }, { audience: 'customer', template: 'CLIENT_REQUESTED_CUSTOMER' }],
  'newsletter.subscribed': [{ audience: 'customer', template: 'NEWSLETTER_DOUBLE_OPT_IN' }],
  'account.created': [{ audience: 'customer', template: 'ACCOUNT_CREATED_CUSTOMER' }],
};

export type PlannedMessage = { audience: Audience; templateId: number; to: string[]; params: Record<string, string | number | boolean | null> };
export type SkipReason = 'no_notification' | 'template_missing' | 'no_customer_email';

/* Planifie les messages d'un événement, sans rien envoyer. Testable sans réseau. */
export function planNotifications(e: DomainEvent, cfg: BrevoConfig): { messages: PlannedMessage[]; skipped: { audience: Audience; template: string; reason: SkipReason }[] } {
  const messages: PlannedMessage[] = [];
  const skipped: { audience: Audience; template: string; reason: SkipReason }[] = [];
  const specs = NOTIFICATIONS[e.type] ?? [];
  if (!specs.length) skipped.push({ audience: 'internal', template: '-', reason: 'no_notification' });
  for (const s of specs) {
    const templateId = cfg.templates[s.template];
    if (!templateId) { skipped.push({ ...s, reason: 'template_missing' }); continue; }
    const to = s.audience === 'internal' ? cfg.internalTo : e.customer?.email ? [e.customer.email] : [];
    if (!to.length) { skipped.push({ ...s, reason: 'no_customer_email' }); continue; }
    messages.push({ audience: s.audience, templateId, to, params: { ref: e.ref ?? '', ...e.data } });
  }
  return { messages, skipped };
}
