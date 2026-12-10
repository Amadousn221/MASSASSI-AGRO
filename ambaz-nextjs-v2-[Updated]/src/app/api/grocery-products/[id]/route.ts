import { NextRequest, NextResponse } from 'next/server';
import { groceryProducts } from '@/data/grocery-products';
import { catalogueMode, readCatalogue } from '@/lib/catalogue/read';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (catalogueMode() === 'supabase') {
    try {
      const product = (await readCatalogue()).find(p=>p.id===id || p.slug===id);
      return NextResponse.json(product ? {source:'supabase',product} : {status:'not_found'}, {status:product?200:404,headers:{'Cache-Control':'no-store'}});
    } catch { return NextResponse.json({status:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}}); }
  }
  const product = groceryProducts.find((p) => p.id === id || p.slug === id);

  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  return NextResponse.json({ product });
}
