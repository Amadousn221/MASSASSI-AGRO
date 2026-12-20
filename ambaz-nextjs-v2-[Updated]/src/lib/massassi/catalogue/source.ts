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

export function catalogueState(env: Env = process.env): CatalogueState {
  if (env.CATALOGUE_SOURCE !== 'wordpress') return 'disabled';
  return readWordPressConfig(env).ok ? 'ready' : 'unconfigured';
}

function client(env: Env = process.env): WordPressClient {
  const r = readWordPressConfig(env);
  if (!r.ok) throw new WordPressError('auth', null, 'not_configured');
  return new WordPressClient(r.config);
}

export async function loadCatalogue(env: Env = process.env): Promise<PublicCatalogue> {
  return client(env).getCatalogue();
}

export async function loadCatalogueItem(code: string, env: Env = process.env): Promise<PublicCatalogueItem | null> {
  return client(env).getCatalogueItem(code);
}

/** Lien « Demander un devis » : le produit est transmis comme besoin libre, jamais comme prix. */
export const quoteHref = (item: Pick<PublicCatalogueItem, 'code' | 'name'>) =>
  `/commande?produit=${encodeURIComponent(item.code)}&nom=${encodeURIComponent(item.name.slice(0, 80))}`;
