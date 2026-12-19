/*
  Interface de stockage des commandes et des demandes de devis.

  Décision d'architecture (19/12/2026) : le stockage durable sera WordPress Headless + WooCommerce.
  Ce contrat est la seule frontière entre le site et le stockage : le futur adaptateur WordPress
  (API REST appelée côté serveur, identifiants hors dépôt) l'implémentera sans toucher aux routes.
  Le stockage par fichiers JSON ne sert qu'au développement et aux tests locaux.
*/

export type RecordKind = 'order' | 'quote';

/* Tout enregistrement porte au minimum sa référence publique et sa date de création (ISO UTC). */
export type StoredRecord = { ref: string; createdAt: string };

export type CreateResult = {
  ref: string;
  /** true si la clé d'idempotence avait déjà servi : rien n'a été écrit, c'est l'enregistrement d'origine. */
  replayed: boolean;
};

export interface RecordStore {
  readonly name: 'json' | 'wordpress';
  /**
   * Crée un enregistrement, une seule fois par clé d'idempotence (double clic, nouvelle tentative réseau).
   * Ne remplace jamais un enregistrement existant.
   */
  create(kind: RecordKind, record: StoredRecord, idempotencyKey?: string): Promise<CreateResult>;
  get(kind: RecordKind, ref: string): Promise<StoredRecord | null>;
}

/* Clé d'idempotence acceptée : 16 à 64 caractères, lettres, chiffres et tirets. */
export const isValidIdempotencyKey = (k: unknown): k is string => typeof k === 'string' && /^[A-Za-z0-9-]{16,64}$/.test(k);

export class StoreUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StoreUnavailableError';
  }
}
