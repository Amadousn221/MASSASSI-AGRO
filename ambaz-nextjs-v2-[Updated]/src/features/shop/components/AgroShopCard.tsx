'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Heart } from 'lucide-react';
import { formatFcfa, packNoun } from '@/lib/massassi/format';
import { useQuoteStore } from '@/store/quoteStore';
import { useMassassiFavorites } from '@/store/massassiFavorites';
import { useHydrated } from '@/features/home/massassi/useHydrated';
import type { Product } from '@/types/product';
import './AgroShopCard.css';

export function AgroShopCard({ product }: { product: Product }) {
  const addLine = useQuoteStore((state) => state.addLine);
  const favorites = useMassassiFavorites((state) => state.items);
  const toggleFavorite = useMassassiFavorites((state) => state.toggle);
  const hydrated = useHydrated();
  const favorite = hydrated && favorites.some((item) => item.id === product.id);
  const variants = product.variants.filter((variant) => variant.available);
  const lowest = variants.reduce((best, variant) => !best || variant.price < best.price ? variant : best, variants[0]);
  const unit = lowest ? packNoun(lowest.size) : '';

  const order = () => {
    if (!lowest) return;
    addLine({ variantId: lowest.id, productId: product.id, name: product.name, pack: lowest.size, price: lowest.price, qty: 1, image: product.images[0]?.src, slug: product.slug });
  };

  return (
    <article className="agro-shop-card">
      <div className="agro-shop-card-visual"><Link href={`/products/${product.slug}`} className="agro-shop-card-image" aria-label={`Voir ${product.name}`}>
        <Image src={product.images[0]?.src ?? '/massassi/products/placeholder.svg'} alt={product.images[0]?.alt ?? product.name} fill sizes="(max-width: 749px) 50vw, (max-width: 991px) 33vw, 25vw" />
      </Link><button type="button" className="agro-shop-card-favorite" aria-label={favorite ? `Retirer ${product.name} des favoris` : `Ajouter ${product.name} aux favoris`} aria-pressed={favorite} onClick={() => toggleFavorite({ id: product.id, slug: product.slug, name: product.name, image: product.images[0]?.src ?? '/massassi/products/placeholder.svg', category: product.category, price: lowest?.price ?? product.price })}><Heart size={20} fill={favorite ? 'currentColor' : 'none'} /></button></div>
      <p className="agro-shop-card-category">{product.category}</p>
      <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
      <p className="agro-shop-card-price">
        <strong>{formatFcfa(lowest?.price ?? product.price)}</strong>
        {unit && <span> par {unit}</span>}
      </p>
      <button type="button" className="agro-shop-card-order" onClick={order} disabled={!lowest}>
        Commander <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </article>
  );
}
