/* Point d'entrée des événements : serveur uniquement. Aucun gestionnaire n'est actif tant que Brevo n'est pas activé. */
import type { OrderRecord } from '../order-server';
import type { QuoteRequestRecord } from '../quote-request';
import { readBrevoConfig } from '../brevo/config';
import { EventDispatcher, MemoryDeliveryLog, type DispatchReport, type EventHandler } from './dispatcher';
import { eventId, type DomainEvent } from './types';

export * from './types';
export { EVENT_CATALOG } from './catalog';

let dispatcher: EventDispatcher | null = null;

/*
  Gestionnaires actifs : aucun aujourd'hui. Brevo (W4.1) s'y ajoutera lorsque BREVO_ENABLED=1 ET que la
  configuration est complète. Si Brevo est « prêt » mais que la passerelle n'existe pas encore, on le dit dans
  les journaux et on n'envoie RIEN.
*/
function handlers(): EventHandler[] {
  const brevo = readBrevoConfig();
  if (brevo.ok) console.warn('[events] Brevo configuré mais la passerelle d’envoi (W4.1) n’est pas implémentée : aucun envoi.');
  return [];
}

export function getDispatcher(): EventDispatcher {
  return (dispatcher ??= new EventDispatcher(handlers(), new MemoryDeliveryLog()));
}

/* À appeler APRÈS un enregistrement réussi. Ne lève jamais, ne bloque pas la réponse plus que les tentatives bornées. */
export async function publishEvent(e: DomainEvent): Promise<DispatchReport | null> {
  try {
    const report = await getDispatcher().publish(e);
    if (report.results.length) console.info('[events]', e.type, e.ref ?? '', report.results.map((r) => `${r.handler}:${r.outcome}`).join(','));
    return report;
  } catch {
    console.error('[events] diffusion impossible', e.type);
    return null;
  }
}

const iso = () => new Date().toISOString();

export function orderReceivedEvent(ref: string, o: OrderRecord): DomainEvent {
  return {
    id: eventId('order.received', ref),
    type: 'order.received',
    occurredAt: iso(),
    ref,
    customer: { name: `${o.customer.firstName} ${o.customer.lastName}`.trim(), company: o.customer.company, email: o.customer.email, phone: o.customer.phone, profile: o.customer.profile },
    data: { totalFcfa: o.subtotalFcfa, priceStatus: 'indicatif', fulfilment: o.fulfilment, lines: o.lines.length },
  };
}

export function quoteRequestedEvent(ref: string, q: QuoteRequestRecord): DomainEvent {
  return {
    id: eventId('quote.requested', ref),
    type: 'quote.requested',
    occurredAt: iso(),
    ref,
    customer: { name: q.customer.name, company: q.customer.company, email: q.customer.email, phone: q.customer.phone, profile: q.customer.profile },
    data: { totalFcfa: q.indicativeTotalFcfa, priceStatus: 'indicatif', fulfilment: q.fulfilment, desiredDate: q.desiredDate, lines: q.lines.length, manualReview: q.manualReview.length > 0 },
  };
}
