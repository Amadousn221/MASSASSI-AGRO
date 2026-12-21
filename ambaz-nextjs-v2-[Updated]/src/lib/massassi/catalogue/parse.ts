/*
  Lecture stricte de la réponse WordPress : liste blanche de champs, invariants de sécurité recontrôlés côté site.
  Tout ce qui sort du contrat est ignoré (jamais recopié), et un prix n'est affiché que si la route est « order ».
*/
import type { CatalogueRoute, CatalogueStatus, PublicCatalogueItem } from './types';

const CODE = /^MA-C-\d{3}$/;
const STATUSES = new Set<CatalogueStatus>(['commande_directe', 'prix_sur_demande', 'indisponible']);
const ROUTES = new Set<CatalogueRoute>(['order', 'quote', 'none']);

const str = (v: unknown, max = 200): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

export function parseCategories(raw: unknown): { slug: string; name: string; family: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((c) => {
      const o = obj(c);
      return { slug: str(o.slug, 80), name: str(o.name, 120), family: str(o.family, 80) };
    })
    .filter((c) => c.slug !== '' && c.name !== '');
}

const intOr0 = (v: unknown): number => (typeof v === 'number' && Number.isInteger(v) && v > 0 && v < 20000 ? v : 0);

/* Prix provisoire : montant entier > 0, unité kg/botte ou vide ; sinon aucun. */
export function parseListPrice(raw: unknown): PublicCatalogueItem['listPrice'] {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const fcfa = typeof o.fcfa === 'number' && Number.isFinite(o.fcfa) ? Math.round(o.fcfa) : 0;
  const unit = o.unit === 'kg' || o.unit === 'botte' ? o.unit : '';
  return fcfa > 0 ? { fcfa, unit } : null;
}

/* Prix indicatif : montant entier > 0, unité lisible, date AAAA-MM-JJ ; sinon aucun. */
export function parseIndicativePrice(raw: unknown): PublicCatalogueItem['indicativePrice'] {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const fcfa = typeof o.fcfa === 'number' && Number.isFinite(o.fcfa) ? Math.round(o.fcfa) : 0;
  const unit = str(o.unit, 80);
  const date = str(o.date, 10);
  if (fcfa <= 0 || !unit || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return { fcfa, unit, date };
}

/* Image : https uniquement (aucun schéma javascript:, data: ou http:), sinon aucune image. */
export function parseImage(raw: unknown): PublicCatalogueItem['image'] {
  const o = obj(raw);
  const url = str(o.url, 400);
  if (!/^https:\/\/[^\s"<>]+$/i.test(url)) return null;
  return { url, alt: str(o.alt, 160), caption: str(o.caption, 160), width: intOr0(o.width), height: intOr0(o.height) };
}

export function parseCatalogueItem(raw: unknown): PublicCatalogueItem | null {
  const o = obj(raw);
  const code = str(o.code, 20);
  const name = str(o.name, 200);
  if (!CODE.test(code) || name === '') return null;
  const status = o.commercialStatus as CatalogueStatus;
  const route = o.route as CatalogueRoute;
  if (!STATUSES.has(status) || !ROUTES.has(route)) return null;

  // Cohérence : seule une fiche « commande directe » peut être commandée ; sinon on dégrade, jamais l'inverse.
  const safeRoute: CatalogueRoute = route === 'order' && status !== 'commande_directe' ? 'quote' : route;
  const price = typeof o.priceFcfa === 'number' && Number.isInteger(o.priceFcfa) && o.priceFcfa > 0 ? o.priceFcfa : null;
  const orderable = safeRoute === 'order' && price !== null;
  const pack = obj(o.pack);
  const minQty = typeof o.minOrderQty === 'number' && Number.isInteger(o.minOrderQty) && o.minOrderQty >= 1 ? o.minOrderQty : null;

  return {
    code,
    name,
    commercialStatus: status,
    route: orderable ? 'order' : safeRoute === 'order' ? 'quote' : safeRoute,
    availability: str(o.availability, 40),
    availabilityNote: str(o.availabilityNote, 200),
    origin: str(o.origin, 80),
    grade: str(o.grade, 80),
    pack: { unit: str(pack.unit, 40), qty: str(pack.qty, 20), contentUnit: str(pack.contentUnit, 20), label: str(pack.label, 80) },
    minOrderQty: minQty,
    priceFcfa: orderable ? price : null,
    categories: parseCategories(o.categories),
    summary: str(o.summary, 300),
    description: str(o.description, 3000),
    listPrice: parseListPrice(o.listPrice),
    indicativePrice: parseIndicativePrice(o.indicativePrice),
    image: parseImage(o.image),
  };
}
