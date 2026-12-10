import { createClient } from '@supabase/supabase-js';
import { getLocalAuthConfig } from '@/lib/auth/local-config';
import type { Product, ProfessionalCatalogue } from '@/types/product';

export function catalogueMode() {
  const explicit = process.env.MASSASSI_CATALOGUE_MODE;
  if (explicit === 'demo') return 'demo';
  if (explicit === 'supabase' || process.env.SUPABASE_LOCAL_URL || process.env.SUPABASE_LOCAL_PUBLISHABLE_KEY) return 'supabase';
  return explicit === undefined ? 'demo' : 'supabase';
}

export type CatalogueProduct = Omit<Product, 'price' | 'availability'> & {
  price: null;
  availability: null;
  catalogue: ProfessionalCatalogue;
};

export async function readCatalogue(): Promise<CatalogueProduct[]> {
  const config = getLocalAuthConfig();
  if (!config) throw new Error('Catalogue configuration unavailable');
  const client = createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  // Bounded pilot snapshot, with explicit failure if the bound is exceeded.
  // Replace with DB-side pagination/search before scaling beyond the pilot.
  const { data, count, error } = await client.from('catalog_products').select(
    'id,sku,slug,name,public_description,catalog_categories!inner(slug,name),catalog_packagings(id,code,label,unit_code,quantity,availability,catalog_prices(amount_xof,currency,valid_from,valid_until))',
    { count: 'exact' },
  ).order('name').order('id').range(0, 999).abortSignal(AbortSignal.timeout(10000));
  if (error || !data || count === null || count !== data.length) throw new Error('Catalogue unavailable or pilot limit exceeded');
  return data.map(row => {
    // PostgREST embeds this many-to-one relation as an object.
    const category = row.catalog_categories as unknown as {slug:string;name:string};
    if (!category?.slug) throw new Error('Missing catalogue category');
    const packagings = row.catalog_packagings.map(pack => {
      const price = pack.catalog_prices[0];
      return {
        id: pack.id, code: pack.code, label: pack.label, unit: pack.unit_code,
        quantity: Number(pack.quantity),
        availability: pack.availability as 'a_confirmer' | 'indisponible',
        amountXof: price ? Number(price.amount_xof) : null,
        validFrom: price?.valid_from ?? null, validUntil: price?.valid_until ?? null,
      };
    }).sort((a,b)=>a.quantity-b.quantity || a.code.localeCompare(b.code));
    return {
      id: row.id, sku: row.sku, slug: row.slug, name: row.name,
      description: row.public_description, category: category.name,
      catalogue: { categorySlug: category.slug, packagings },
      vendor: 'MASSASSI-AGRO', brand: '', currency: 'XOF', price: null,
      compareAtPrice: null, availability: null, images: [], variants: [], colors: [],
      sizes: [], tags: [], badge: null, features: [], rating: 0, reviewCount: 0,
      reviews: [], relatedProducts: [], pairsWellWith: [], createdAt: '', countdownEnd: null,
    };
  });
}

export const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export function matchesCategory(product: CatalogueProduct, category: string) {
  const aliases: Record<string,string> = { vegetables:'legumes', 'fresh fruits':'fruits', grocery:'epicerie' };
  const input = normalize(category);
  const key = aliases[input] ?? input;
  return [product.category,product.catalogue.categorySlug].some(value => normalize(value) === key || normalize(value) === input);
}

export function matchesQuery(product: CatalogueProduct, query: string) {
  const q = normalize(query);
  return [product.name,product.sku,product.category,product.description].some(value=>normalize(value).includes(q));
}
