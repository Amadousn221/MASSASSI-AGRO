/*
  Diffusion fiable des événements métier vers des gestionnaires (Brevo transactionnel, CRM, marketing…).

  Garanties (dans ce processus) :
  - un gestionnaire en échec ne fait JAMAIS échouer l'action utilisateur (déjà enregistrée) ;
  - nouvelles tentatives bornées avec attente croissante ;
  - déduplication par (gestionnaire, identifiant d'événement) : un même événement n'est pas envoyé deux fois ;
  - un échec définitif est conservé (journal « dead letter », sans donnée personnelle) pour reprise.

  LIMITE ASSUMÉE : sur Vercel, la mémoire d'un processus ne survit pas. La reprise durable et la déduplication
  durable seront assurées par une « boîte d'envoi » côté WordPress (table + Action Scheduler) au chantier W4.1.
  Ce module définit le contrat ; `DeliveryLog` est l'interface à brancher sur cette boîte d'envoi.
*/
import type { DomainEvent } from './types';

export interface EventHandler {
  readonly name: string;
  handles(e: DomainEvent): boolean;
  /** Lève une exception en cas d'échec (le dispatcher réessaie). Doit être idempotent côté fournisseur si possible. */
  handle(e: DomainEvent): Promise<void>;
}

export interface DeliveryLog {
  isDone(key: string): Promise<boolean>;
  markDone(key: string): Promise<void>;
  markFailed(key: string, info: { attempts: number; error: string; at: string }): Promise<void>;
}

export class MemoryDeliveryLog implements DeliveryLog {
  readonly done = new Set<string>();
  readonly failed = new Map<string, { attempts: number; error: string; at: string }>();
  async isDone(key: string) { return this.done.has(key); }
  async markDone(key: string) { this.done.add(key); this.failed.delete(key); }
  async markFailed(key: string, info: { attempts: number; error: string; at: string }) { this.failed.set(key, info); }
}

export type DeliveryResult = { handler: string; outcome: 'sent' | 'duplicate' | 'failed'; attempts: number };
export type DispatchReport = { event: string; results: DeliveryResult[] };

export type DispatcherOptions = { maxAttempts?: number; backoffMs?: number; sleep?: (ms: number) => Promise<void> };

export class EventDispatcher {
  private readonly maxAttempts: number;
  private readonly backoffMs: number;
  private readonly sleep: (ms: number) => Promise<void>;

  constructor(private readonly handlers: EventHandler[], private readonly log: DeliveryLog, opts: DispatcherOptions = {}) {
    this.maxAttempts = opts.maxAttempts ?? 3;
    this.backoffMs = opts.backoffMs ?? 200;
    this.sleep = opts.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  }

  /** Ne lève jamais. Sans gestionnaire (Brevo désactivé) : rapport vide, aucun appel externe. */
  async publish(e: DomainEvent): Promise<DispatchReport> {
    const results: DeliveryResult[] = [];
    for (const h of this.handlers) {
      if (!h.handles(e)) continue;
      const key = `${h.name}:${e.id}`;
      try {
        if (await this.log.isDone(key)) { results.push({ handler: h.name, outcome: 'duplicate', attempts: 0 }); continue; }
        let attempts = 0;
        let lastError = '';
        let ok = false;
        while (attempts < this.maxAttempts && !ok) {
          attempts++;
          try { await h.handle(e); ok = true; }
          catch (err) {
            lastError = err instanceof Error ? err.name : 'error'; // jamais le message : il pourrait contenir des données
            if (attempts < this.maxAttempts) await this.sleep(this.backoffMs * attempts);
          }
        }
        if (ok) { await this.log.markDone(key); results.push({ handler: h.name, outcome: 'sent', attempts }); }
        else { await this.log.markFailed(key, { attempts, error: lastError, at: new Date().toISOString() }); results.push({ handler: h.name, outcome: 'failed', attempts }); }
      } catch {
        results.push({ handler: h.name, outcome: 'failed', attempts: 0 }); // le journal lui-même a échoué
      }
    }
    return { event: e.id, results };
  }
}
