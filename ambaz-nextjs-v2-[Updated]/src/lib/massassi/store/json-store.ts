/* Stockage par fichiers JSON : développement et tests locaux uniquement (disque non durable en production). */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { CreateResult, RecordKind, RecordStore, StoredRecord } from './types';

/* Dossier de stockage. ORDERS_DIR l'impose ; en développement, `.data/orders` (ignoré par Git) ; sinon aucun. */
export function ordersDir(): string | null {
  if (process.env.ORDERS_DIR) return path.resolve(process.env.ORDERS_DIR);
  if (process.env.NODE_ENV !== 'production') return path.resolve(process.cwd(), '.data', 'orders');
  return null;
}

/* Les références sont générées par le serveur ; on refuse tout de même ce qui sortirait du dossier. */
const SAFE_REF = /^[A-Za-z0-9-]{3,40}$/;

export class JsonFileStore implements RecordStore {
  readonly name = 'json' as const;
  constructor(private readonly dir: string) {}

  /* Commandes à la racine (compatibilité avec les fichiers déjà écrits), devis dans « devis/ ». */
  private fileFor(kind: RecordKind, ref: string) {
    if (!SAFE_REF.test(ref)) throw new Error('invalid_ref');
    return path.join(this.dir, kind === 'quote' ? 'devis' : '', `${ref}.json`);
  }

  private idemFile(kind: RecordKind, key: string) {
    return path.join(this.dir, '_idem', `${kind}-${createHash('sha256').update(key).digest('hex').slice(0, 40)}.json`);
  }

  /* Le fichier de réservation peut être lu pendant qu'un envoi concurrent l'écrit : on réessaie brièvement. */
  private async readReservedRef(idem: string): Promise<string> {
    for (let i = 0; i < 20; i++) {
      try {
        const { ref } = JSON.parse(await readFile(idem, 'utf8')) as { ref?: string };
        if (ref) return ref;
      } catch {
        /* contenu pas encore écrit, ou réservation libérée */
      }
      await new Promise((r) => setTimeout(r, 15));
    }
    throw new Error('idempotency_unreadable');
  }

  async create(kind: RecordKind, record: StoredRecord, idempotencyKey?: string): Promise<CreateResult> {
    const target = this.fileFor(kind, record.ref);
    await mkdir(path.dirname(target), { recursive: true });

    let reserved: string | null = null;
    if (idempotencyKey) {
      const idem = this.idemFile(kind, idempotencyKey);
      await mkdir(path.dirname(idem), { recursive: true });
      try {
        await writeFile(idem, JSON.stringify({ ref: record.ref }), { encoding: 'utf8', flag: 'wx' }); // réservation atomique
        reserved = idem;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
        return { ref: await this.readReservedRef(idem), replayed: true };
      }
    }

    try {
      await writeFile(target, JSON.stringify(record, null, 2), { encoding: 'utf8', flag: 'wx' }); // jamais écrasé
    } catch (e) {
      if (reserved) await rm(reserved, { force: true }); // rien n'a été enregistré : la clé reste utilisable
      throw e;
    }
    return { ref: record.ref, replayed: false };
  }

  async get(kind: RecordKind, ref: string): Promise<StoredRecord | null> {
    try {
      return JSON.parse(await readFile(this.fileFor(kind, ref), 'utf8')) as StoredRecord;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw e;
    }
  }
}
