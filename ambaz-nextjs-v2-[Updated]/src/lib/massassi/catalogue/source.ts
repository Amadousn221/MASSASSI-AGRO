/*
  Source du catalogue public — SERVEUR UNIQUEMENT.
  Désactivé par défaut : le catalogue WordPress n'est lu que si CATALOGUE_SOURCE=wordpress ET si l'intégration WordPress est
  valide (mêmes garde-fous que les commandes : HTTPS, GO production explicite). products.json reste la source du site tant
  que la bascule n'est pas validée par le responsable. Jamais de repli silencieux sur products.json : une erreur est remontée.
*/
import { readWordPressConfig } from '../wordpress/config';
import { WordPressClient, WordPressError } from '../wordpress/client';
import type { PublicCatalogue, PublicCatalogueItem } from './types';

type Env = Record<string, string | undefined>;
export type CatalogueState = 'disabled' | 'unconfigured' | 'ready';

/* Développement local uniquement : lit le catalogue public déjà publié (/api/catalogue d'un déploiement) au lieu de WordPress,
   sans aucun identifiant. Ignoré en production (NODE_ENV !== 'development'). */
function devFeed(env: Env): string | null {
  const u = env.CATALOGUE_DEV_FEED;
  return env.NODE_ENV === 'development' && u && /^https:\/\//.test(u) ? u : null;
}

export function catalogueState(env: Env = process.env): CatalogueState {
  if (devFeed(env)) return 'ready';
  if (env.CATALOGUE_SOURCE !== 'wordpress') return 'disabled';
  return readWordPressConfig(env).ok ? 'ready' : 'unconfigured';
}

function client(env: Env = process.env): WordPressClient {
  const r = readWordPressConfig(env);
  if (!r.ok) throw new WordPressError('auth', null, 'not_configured');
  return new WordPressClient(r.config);
}

/* Mémoire courte (60 s) : le catalogue compte plusieurs pages WordPress, la boutique ne doit pas les relire à chaque requête. */
let memo: { at: number; key: string; value: PublicCatalogue } | null = null;

export async function loadCatalogue(env: Env = process.env): Promise<PublicCatalogue> {
  const key = String(env.CATALOGUE_DEV_FEED ?? env.WP_API_BASE_URL ?? '');
  if (memo && memo.key === key && Date.now() - memo.at < 60_000) return memo.value;
  const value = await loadCatalogueUncached(env);
  memo = { at: Date.now(), key, value };
  return value;
}

async function loadCatalogueUncached(env: Env): Promise<PublicCatalogue> {
  const feed = devFeed(env);
  if (feed) {
    const r = await fetch(feed, { cache: 'no-store' });
    if (!r.ok) throw new WordPressError('transient', r.status, 'dev_feed');
    const j = (await r.json()) as PublicCatalogue;
    return { items: j.items, categories: j.categories, total: j.items.length };
  }
  return client(env).getCatalogue();
}

export async function loadCatalogueItem(code: string, env: Env = process.env): Promise<PublicCatalogueItem | null> {
  if (devFeed(env)) return (await loadCatalogue(env)).items.find((i) => i.code === code) ?? null;
  return client(env).getCatalogueItem(code);
}

/** Lien « Demander un devis » : le produit est transmis comme besoin libre, jamais comme prix. */
export const quoteHref = (item: Pick<PublicCatalogueItem, 'code' | 'name'>) =>
  `/commande?produit=${encodeURIComponent(item.code)}&nom=${encodeURIComponent(item.name.slice(0, 80))}`;
