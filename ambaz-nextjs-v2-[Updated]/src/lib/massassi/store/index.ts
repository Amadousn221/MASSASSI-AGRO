/* Point d'entrée unique du stockage : serveur uniquement. */
import { JsonFileStore, ordersDir } from './json-store';
import { StoreUnavailableError, type CreateResult, type RecordKind, type RecordStore, type StoredRecord } from './types';
import { WordPressClient, WordPressError } from '../wordpress/client';
import { describeConfig, readWordPressConfig } from '../wordpress/config';
import { WordPressStore } from './wordpress-store';

export * from './types';
export { ordersDir } from './json-store';

/*
  STORE_DRIVER :
  - « json » (défaut) : fichiers locaux, développement et tests. En production sans ORDERS_DIR : aucun stockage (null).
  - « wordpress » : WordPress Headless + WooCommerce (API privée, identifiants côté serveur uniquement).
    Mode STRICT : si WordPress est désactivé, mal configuré ou en échec, on NE BASCULE JAMAIS vers le JSON ni vers un
    autre canal en silence. L'appelant reçoit une erreur explicite et l'utilisateur peut réessayer.
*/
export const storeDriver = (): 'json' | 'wordpress' => (process.env.STORE_DRIVER === 'wordpress' ? 'wordpress' : 'json');

export function getStore(): RecordStore | null {
  const driver = process.env.STORE_DRIVER || 'json';
  if (driver === 'wordpress') {
    const cfg = readWordPressConfig();
    if (cfg.ok === false) throw new StoreUnavailableError(describeConfig(cfg));
    return new WordPressStore(new WordPressClient(cfg.config));
  }
  if (driver !== 'json') throw new StoreUnavailableError(`STORE_DRIVER inconnu : ${driver}`);
  const dir = ordersDir();
  return dir ? new JsonFileStore(dir) : null;
}

export type SaveOutcome =
  | { stored: true; ref: string; replayed: boolean; driver: 'json' | 'wordpress' }
  | { stored: false; strict: boolean; reason: 'no_store' | 'not_configured' | 'failed'; retryable: boolean; detail: string };

/*
  Enregistre un enregistrement et dit ce qu'il s'est passé, sans jamais lever d'exception.
  `strict` (driver WordPress) : l'appelant doit répondre par une erreur, sans repli par e-mail ni fichier.
  Le détail est SANS secret ni donnée personnelle (type d'erreur, code HTTP, code de l'API).
*/
export async function saveRecord(kind: RecordKind, record: StoredRecord, idempotencyKey?: string): Promise<SaveOutcome> {
  const strict = storeDriver() === 'wordpress';
  let store: RecordStore | null;
  try {
    store = getStore();
  } catch (e) {
    return { stored: false, strict, reason: 'not_configured', retryable: false, detail: e instanceof Error ? e.message : 'config' };
  }
  if (!store) return { stored: false, strict, reason: 'no_store', retryable: false, detail: 'aucun stockage configuré' };
  try {
    const r: CreateResult = await store.create(kind, record, idempotencyKey);
    return { stored: true, ref: r.ref, replayed: r.replayed, driver: store.name };
  } catch (e) {
    const retryable = e instanceof WordPressError ? e.retryable : true;
    return { stored: false, strict, reason: 'failed', retryable, detail: e instanceof WordPressError ? e.message : 'écriture impossible' };
  }
}
