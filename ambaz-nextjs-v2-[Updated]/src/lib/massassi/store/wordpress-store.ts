/* Stockage durable : WordPress + WooCommerce via l'API privée `massassi/v1`. SERVEUR UNIQUEMENT. */
import { createHash } from 'node:crypto';
import { WordPressClient } from '../wordpress/client';
import { toWpOrder, toWpQuote } from '../wordpress/mapping';
import type { OrderRecord } from '../order-server';
import type { QuoteRequestRecord } from '../quote-request';
import { isValidIdempotencyKey, type CreateResult, type RecordKind, type RecordStore, type StoredRecord } from './types';

export class WordPressStore implements RecordStore {
  readonly name = 'wordpress' as const;
  constructor(private readonly client: WordPressClient) {}

  /*
    WordPress fixe la référence publique : celle renvoyée REMPLACE la référence provisoire du site.
    Clé d'idempotence envoyée = empreinte (clé du formulaire + contenu). Conséquences voulues :
    - double clic ou nouvelle tentative réseau, même contenu -> même clé -> la référence d'origine, jamais de doublon ;
    - contenu modifié après un premier envoi -> autre clé -> nouvelle demande, jamais de conflit 409 incompréhensible.
    Sans clé de formulaire, on part de la référence provisoire (stable pendant toute la requête).
  */
  async create(kind: RecordKind, record: StoredRecord, idempotencyKey?: string): Promise<CreateResult> {
    const payload = kind === 'quote' ? toWpQuote(record as QuoteRequestRecord) : toWpOrder(record as OrderRecord);
    const base = idempotencyKey && isValidIdempotencyKey(idempotencyKey) ? idempotencyKey : `ref-${record.ref}`;
    const key = createHash('sha256').update(`${kind}|${base}|${JSON.stringify(payload)}`).digest('hex').slice(0, 48);
    const r = await this.client.createRecord(kind, payload, key);
    return { ref: r.ref, replayed: r.replayed };
  }

  async get(kind: RecordKind, ref: string): Promise<StoredRecord | null> {
    const v = await this.client.getRecord(kind, ref);
    return v ? { ref: v.ref, createdAt: v.createdAt } : null;
  }
}
