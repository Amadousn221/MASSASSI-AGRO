import { NextRequest, NextResponse } from 'next/server';
import { groceryProducts } from '@/data/grocery-products';
import type { Product } from '@/types/product';
import type { FilterCounts } from '@/types/common';
import { catalogueMode, readCatalogue, matchesCategory, matchesQuery } from '@/lib/catalogue/read';

/**
 * Grocery-only listing endpoint.
 * Mirrors the shape of /api/products so the shared UI can consume it unchanged.
 */

function buildFilterCounts(products: Product[], key: 'category' | 'brand'): FilterCounts[] {
  const map = new Map<string, number>();
  products.forEach((p) => {
    const v = p[key];
    if (!v) return;
    map.set(v, (map.get(v) ?? 0) + 1);
  });
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
}

function buildColorCounts(products: Product[]): FilterCounts[] {
  const map = new Map<string, number>();
  products.forEach((p) =>
    p.colors.forEach((c) => map.set(c.name, (map.get(c.name) ?? 0) + 1))
  );
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
}

function buildSizeCounts(products: Product[]): FilterCounts[] {
  const map = new Map<string, number>();
  products.forEach((p) =>
    p.sizes.forEach((s) => map.set(s, (map.get(s) ?? 0) + 1))
  );
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const rawPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 10000) : 1;
  const rawLimit = Number(searchParams.get('limit') ?? '12');
  const limit = Number.isSafeInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 12;
  const category = searchParams.get('category');
  const collection = searchParams.get('collection');
  const brand = searchParams.get('brand');
  const color = searchParams.get('color');
  const size = searchParams.get('size');
  const minPrice = searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined;
  const maxPrice = searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined;
  const sort = searchParams.get('sort') || 'featured';
  const availability = searchParams.get('availability');
  const query = searchParams.get('q');

  if (catalogueMode() === 'supabase') {
    try {
      const all = await readCatalogue();
      const counts = new Map<string, number>();
      for (const product of all) counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
      const filtered = all.filter(product => (!category || matchesCategory(product,category)) && (!query || matchesQuery(product,query)));
      if (sort === 'name-desc') filtered.sort((a,b)=>b.name.localeCompare(a.name,'fr'));
      else filtered.sort((a,b)=>a.name.localeCompare(b.name,'fr'));
      const totalProducts = filtered.length;
      const totalPages = Math.max(1,Math.ceil(totalProducts/limit));
      return NextResponse.json({
        source:'supabase', products:filtered.slice((page-1)*limit,page*limit),
        pagination:{currentPage:page,totalPages,totalProducts,hasNext:page<totalPages,hasPrev:page>1},
        filters:{categories:[...counts].map(([name,count])=>({name,count})),brands:[],colors:[],sizes:[],priceRange:{min:0,max:0}},
      },{headers:{'Cache-Control':'no-store'}});
    } catch { return NextResponse.json({status:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}}); }
  }
  const previewProducts = groceryProducts;
  let filtered = [...previewProducts];

  if (query) {
    const q = query.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    );
  }
  if (category) filtered = filtered.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  if (collection) {
    filtered = filtered.filter((p) => {
      const slug = p.category.toLowerCase().replace(/&/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/-$/, '');
      return slug === collection || (p.collections?.includes(collection) ?? false);
    });
  }
  if (brand) filtered = filtered.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
  if (color) filtered = filtered.filter((p) => p.colors.some((c) => c.name.toLowerCase() === color.toLowerCase()));
  if (size) filtered = filtered.filter((p) => p.sizes.some((s) => s.toLowerCase() === size.toLowerCase()));
  if (minPrice !== undefined) filtered = filtered.filter((p) => p.price >= minPrice);
  if (maxPrice !== undefined) filtered = filtered.filter((p) => p.price <= maxPrice);
  if (availability) filtered = filtered.filter((p) => p.availability === availability);

  const categories = buildFilterCounts(previewProducts, 'category');
  const brands = buildFilterCounts(previewProducts, 'brand');
  const colors = buildColorCounts(previewProducts);
  const sizes = buildSizeCounts(previewProducts);

  const prices = previewProducts.map((p) => p.price);
  const priceRange = {
    min: Math.min(...prices, 0),
    max: Math.max(...prices, 100),
  };

  // Sort
  switch (sort) {
    case 'price-asc':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'best-selling':
      filtered.sort((a, b) => b.reviewCount - a.reviewCount);
      break;
    case 'name-asc':
      filtered.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'name-desc':
      filtered.sort((a, b) => b.name.localeCompare(a.name));
      break;
    default:
      break;
  }

  const totalProducts = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / limit));
  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);

  return NextResponse.json({
    source: 'demo',
    products: paginated,
    pagination: {
      currentPage: page,
      totalPages,
      totalProducts,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
    filters: {
      categories,
      brands,
      colors,
      sizes,
      priceRange,
    },
  });
}
