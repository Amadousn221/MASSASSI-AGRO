'use client';

import { Produce, isTemplateImage } from '@/features/grocery-shop/components/Produce';
import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/types/product';
import { cataloguePriceLabel } from '@/lib/catalogue/presentation';

interface GroceryProductCardProps {
  product: Product;
  /** Explicit countdown toggle. Falls back to `index === 0` when not provided. */
  showCountdown?: boolean;
  /** Used to auto-show countdown on the first item when `showCountdown` is undefined. */
  index?: number;
  /** Base href for the product detail page. Default: `/grocery/product`. */
  hrefBase?: string;
}

export function GroceryProductCard({
  product,
  hrefBase = '/grocery/product',
}: GroceryProductCardProps) {
  const img1 = product.images[0]?.src ?? '';
  const productHref = `${hrefBase}/${product.slug}`;

  return (
    <div className="gfp-card">
      <Link href={productHref} tabIndex={-1} className="gfp-card-img-wrap" aria-label={product.name}>
        <div className="gfp-img-inner">
          {!isTemplateImage(img1) ? <Image
            src={img1}
            alt={product.name}
            fill
            style={{ objectFit: 'cover', objectPosition: 'center' }}
            sizes="(min-width: 992px) 20vw, (min-width: 750px) 30vw, 45vw"
          /> : <Produce slug={product.slug}/>}
        </div>
      </Link>

      <div className="gfp-card-info">
        <Link href={productHref} className="gfp-card-name">{product.name}</Link>
        <div className="gfp-card-price">
          <span className="gfp-price-new">{cataloguePriceLabel(product)}</span>
        </div>
        <Link href={productHref} className="gfp-quick-add" aria-label={"Voir le produit • "+product.name}>Voir le produit</Link>
      </div>

      <style>{`
        .gfp-card {
          position: relative;
          background-color: #fff;
          border: 1px solid #eee;
          border-radius: 10px;
          overflow: hidden;
          min-width: 0;
          transition: border-color 280ms ease;
        }
        .gfp-card:hover { border-color: #d8d8d8; }

        .gfp-card-img-wrap {
          display: block;
          position: relative;
          aspect-ratio: 1 / 1;
          background-color: #fff;
          overflow: hidden;
        }
        .gfp-img-inner {
          position: absolute;
          inset: 0;
        }
        .gfp-img-inner img { transition: transform 500ms ease; }
        .gfp-card:hover .gfp-img-inner img { transform: scale(1.05); }

        .gfp-card-info {
          padding: 12px 14px 14px;
          text-align: left;
        }
        .gfp-card-name {
          display: block;
          font-size: 15px;
          font-weight: 600;
          color: #222;
          margin-bottom: 6px;
          text-decoration: none;
          transition: color 200ms ease;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          letter-spacing: -0.1px;
        }
        .gfp-card-name:hover { color: #1B8057; }

        .gfp-card-price {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 8px;
          margin-bottom: 12px;
        }
        .gfp-price-old {
          font-size: 12px;
          color: #aaa;
          text-decoration: line-through;
        }
        .gfp-price-new {
          font-size: 14px;
          font-weight: 700;
          color: #222;
        }
        .gfp-price-new.is-sale { color: #222; }

        .gfp-quick-add {
          width: 100%;
          height: 52px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-size: 16px;
          font-weight: 500;
          color: #2c6e3a;
          background-color: #dbeadd;
          padding: 0 18px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          transition: background-color 260ms ease, color 260ms ease;
        }
        .gfp-quick-add:hover {
          background-color: #14532d;
          color: #fff;
        }

        @media (max-width: 749px) {
          .gfp-quick-add { height: 44px; font-size: 13px; padding: 0 8px; }
        }

        @media (min-width: 750px) {
          .gfp-card-info { padding: 14px 16px 16px; }
          .gfp-card-name { font-size: 16px; }
          .gfp-price-new { font-size: 15px; }
        }

      `}</style>
    </div>
  );
}
