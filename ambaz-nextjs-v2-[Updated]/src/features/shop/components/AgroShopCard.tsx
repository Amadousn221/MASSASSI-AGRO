'use client';

import { HomeProductCard } from '@/features/home/components/HomeProductCard';
import type { Product } from '@/types/product';

export function AgroShopCard({ product }: { product: Product }) {
  return <HomeProductCard product={product} index={0} showCountdown={false} showScrollText={false} />;
}
