import { NextRequest, NextResponse } from 'next/server';
import { groceryProducts } from '@/data/grocery-products';
import { catalogueMode, readCatalogue, matchesQuery } from '@/lib/catalogue/read';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q') || '';

  if (catalogueMode() === 'supabase') {
    try {
      const results = (await readCatalogue()).filter(product=>matchesQuery(product,query)).slice(0,6);
      return NextResponse.json({source:'supabase',products:results,suggestions:results.map(p=>p.name).slice(0,5)},{headers:{'Cache-Control':'no-store'}});
    } catch { return NextResponse.json({status:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}}); }
  }
  if (!query.trim()) {
    const popular = groceryProducts
      .slice()
      .sort((a, b) => b.reviewCount - a.reviewCount)
      .slice(0, 6);

    return NextResponse.json({
      products: popular,
      suggestions: [],
    });
  }

  const q = query.toLowerCase();

  const results = groceryProducts
    .filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    )
    .slice(0, 6);

  const suggestions = Array.from(
    new Set(
      results
        .flatMap((p) => [p.name, ...p.tags])
        .filter((s) => s.toLowerCase().includes(q))
    )
  ).slice(0, 5);

  return NextResponse.json({ products: results, suggestions });
}
