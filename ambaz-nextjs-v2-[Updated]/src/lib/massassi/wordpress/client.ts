/*
  Client de l'API privée WordPress `massassi/v1` — SERVEUR UNIQUEMENT.
  Ne jamais importer depuis un composant client : il manipule les identifiants WordPress (mot de passe d'application).

  Règles :
  - aucune redirection suivie (l'en-tête Authorization ne doit jamais partir vers un autre hôte) ;
  - délai maximal par tentative ; nouvelles tentatives UNIQUEMENT sur les échecs transitoires, avec la même clé
    d'idempotence (sans risque de doublon : le plugin renvoie la référence d'origine) ;
  - jamais de repli silencieux : un échec est remonté sous forme d'erreur typée ;
  - aucun identifiant, aucune charge utile, aucune réponse brute dans les journaux ni dans les messages d'erreur.
*/
import { authHeader, type WordPressConfig } from './config';
import { parseCatalogueItem, parseCategories } from '../catalogue/parse';
import type { PublicCatalogue, PublicCatalogueItem } from '../catalogue/types';

export type WordPressErrorKind =
  | 'transient' // réseau, délai dépassé, 429/5xx, « en cours » : réessayer plus tard est sûr
  | 'rejected' // 400/413/422 : le plugin refuse la charge utile (défaut de contrat, pas de réessai utile)
  | 'conflict' // 409 : clé d'idempotence réutilisée avec un autre contenu
  | 'auth' // 401/403 : identifiants ou droits à corriger côté configuration
  | 'not_found'
  | 'unexpected'; // redirection, réponse illisible ou hors contrat

export class WordPressError extends Error {
  constructor(
    readonly kind: WordPressErrorKind,
    readonly status: number | null,
    readonly code: string | null,
    readonly fields: string[] = [],
  ) {
    super(`wordpress:${kind}${status ? `:${status}` : ''}${code ? `:${code}` : ''}`);
    this.name = 'WordPressError';
  }
  /** Vrai si l'utilisateur peut réessayer plus tard sans rien changer. */
  get retryable() {
    return this.kind === 'transient';
  }
}

export type CreatedRecord = { ref: string; status: string; replayed: boolean };
export type RecordView = { ref: string; kind: string; status: string; createdAt: string; totalFcfa: number; priceStatus: string; lines: unknown[] };

export type ClientDeps = { fetch?: typeof fetch; sleep?: (ms: number) => Promise<void>; backoffMs?: number };

const REF = /^[CD]-\d{6}-[A-Z0-9]{6}$/;
const TRANSIENT_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

export class WordPressClient {
  private readonly doFetch: typeof fetch;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly backoffMs: number;

  constructor(private readonly cfg: WordPressConfig, deps: ClientDeps = {}) {
    this.doFetch = deps.fetch ?? fetch;
    this.sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
    this.backoffMs = deps.backoffMs ?? 400;
  }

  async createRecord(kind: 'order' | 'quote', payload: unknown, idempotencyKey: string): Promise<CreatedRecord> {
    const json = await this.request('POST', `/${kind === 'quote' ? 'quotes' : 'orders'}`, payload, idempotencyKey);
    const o = (json ?? {}) as Record<string, unknown>;
    if (typeof o.ref !== 'string' || !REF.test(o.ref) || typeof o.status !== 'string') throw new WordPressError('unexpected', null, 'bad_response');
    return { ref: o.ref, status: o.status, replayed: o.replayed === true };
  }

  async getRecord(kind: 'order' | 'quote', ref: string): Promise<RecordView | null> {
    if (!REF.test(ref)) return null;
    try {
      const json = await this.request('GET', `/${kind === 'quote' ? 'quotes' : 'orders'}/${encodeURIComponent(ref)}`);
      return json as RecordView;
    } catch (e) {
      if (e instanceof WordPressError && e.kind === 'not_found') return null;
      throw e;
    }
  }

  /** Catalogue public (produits publiés uniquement, champs publics uniquement). Les entrées hors contrat sont écartées. */
  async getCatalogue(): Promise<PublicCatalogue> {
    const items: PublicCatalogueItem[] = [];
    let categories: PublicCatalogue['categories'] = [];
    let total = 0;
    for (let page = 1; page <= 10; page++) {
      const j = (await this.request('GET', `/catalogue?page=${page}&per_page=100`)) as { items?: unknown; total?: unknown; categories?: unknown };
      if (!Array.isArray(j.items)) throw new WordPressError('unexpected', null, 'bad_response');
      for (const raw of j.items) {
        const it = parseCatalogueItem(raw);
        if (it) items.push(it);
      }
      categories = parseCategories(j.categories);
      total = typeof j.total === 'number' ? j.total : items.length;
      if (j.items.length < 100 || items.length >= total) break;
    }
    return { items, categories, total };
  }

  async getCatalogueItem(code: string): Promise<PublicCatalogueItem | null> {
    if (!/^MA-C-\d{3}$/.test(code)) return null;
    try {
      return parseCatalogueItem(await this.request('GET', `/catalogue/${code}`));
    } catch (e) {
      if (e instanceof WordPressError && e.kind === 'not_found') return null;
      throw e;
    }
  }

  /** Santé du plugin (aucune donnée métier) : sert à la recette en Preview. */
  async health(): Promise<{ plugin: string; rulesConfigured: boolean; tiersEnabled: boolean }> {
    const j = (await this.request('GET', '/health')) as { plugin?: string; rules?: { configured?: boolean }; tiers?: { enabled?: boolean } };
    return { plugin: String(j.plugin ?? ''), rulesConfigured: j.rules?.configured === true, tiersEnabled: j.tiers?.enabled === true };
  }

  private async request(method: 'GET' | 'POST', path: string, body?: unknown, idempotencyKey?: string): Promise<unknown> {
    const url = this.cfg.baseUrl + this.cfg.apiPath + path;
    const attempts = 1 + (method === 'POST' && !idempotencyKey ? 0 : this.cfg.retries);
    let last: WordPressError | null = null;

    for (let attempt = 1; attempt <= attempts; attempt++) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), this.cfg.timeoutMs);
      try {
        const res = await this.doFetch(url, {
          method,
          redirect: 'manual',
          cache: 'no-store',
          signal: ctrl.signal,
          headers: {
            Authorization: authHeader(this.cfg),
            Accept: 'application/json',
            ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
            ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
          },
          body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        const err = await this.classify(res);
        if (!err) return await this.readJson(res);
        last = err;
      } catch (e) {
        last = e instanceof WordPressError ? e : new WordPressError('transient', null, (e as Error)?.name === 'AbortError' ? 'timeout' : 'network');
      } finally {
        clearTimeout(timer);
      }
      if (!last.retryable || attempt === attempts) break;
      await this.sleep(this.backoffMs * attempt);
    }
    throw last ?? new WordPressError('unexpected', null, 'no_result');
  }

  /** null si succès (200/201) ; sinon l'erreur typée. Ne lit que le code d'erreur de la réponse, jamais le message. */
  private async classify(res: Response): Promise<WordPressError | null> {
    const s = res.status;
    if (s === 200 || s === 201) return null;
    if (s >= 300 && s < 400) return new WordPressError('unexpected', s, 'redirect');
    const info = await this.errorInfo(res);
    if (s === 409) return info.code === 'massassi_in_progress' ? new WordPressError('transient', s, info.code) : new WordPressError('conflict', s, info.code);
    if (s === 401 || s === 403) return new WordPressError('auth', s, info.code);
    if (s === 404) return new WordPressError('not_found', s, info.code);
    if (s === 400 || s === 413 || s === 422) return new WordPressError('rejected', s, info.code, info.fields);
    if (TRANSIENT_STATUS.has(s)) return new WordPressError('transient', s, info.code);
    return new WordPressError('unexpected', s, info.code);
  }

  private async errorInfo(res: Response): Promise<{ code: string | null; fields: string[] }> {
    try {
      const j = (await res.json()) as { code?: unknown; data?: { fields?: Record<string, unknown> } };
      const code = typeof j.code === 'string' && /^[a-z0-9_]{1,60}$/i.test(j.code) ? j.code : null;
      const fields = j.data?.fields ? Object.keys(j.data.fields).filter((k) => /^[A-Za-z0-9_.]{1,80}$/.test(k)).slice(0, 20) : [];
      return { code, fields };
    } catch {
      return { code: null, fields: [] };
    }
  }

  private async readJson(res: Response): Promise<unknown> {
    try {
      return await res.json();
    } catch {
      throw new WordPressError('unexpected', res.status, 'bad_json');
    }
  }
}
