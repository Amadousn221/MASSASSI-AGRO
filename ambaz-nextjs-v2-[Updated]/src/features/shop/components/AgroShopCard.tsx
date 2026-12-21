'use client';

import Link from 'next/link';
import { HomeProductCard } from '@/features/home/components/HomeProductCard';
import type { Product } from '@/types/product';
import { indicativeLabel } from '@/lib/massassi/catalogue/to-product';

/* Produit du catalogue WordPress : pas de prix ni d'ajout rapide, la fiche propose le devis. */
function CatalogueShopCard({ product }: { product: Product }) {
  const href = `/catalogue/${product.slug}`;
  const photo = product.images[0];
  const ind = (product as unknown as { indicative?: Parameters<typeof indicativeLabel>[0] | null }).indicative ?? null;
  const hasPhoto = photo && !photo.src.endsWith('/placeholder.svg');
  return (
    <div className="wpc-card">
      <Link href={href} className="wpc-image" aria-label={`Voir ${product.name}`}>
        {hasPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.src} alt={photo.alt || product.name} loading="lazy" />
        ) : (
          <span className="wpc-ph">Photo à venir</span>
        )}
      </Link>
      <div className="wpc-info">
        <h3><Link href={href}>{product.name}</Link></h3>
        {ind ? <p className="wpc-ind">{indicativeLabel(ind)}<small>Prix indicatif du marché</small></p> : <p>Prix sur demande</p>}
        <Link href={href} className="wpc-link">Demander un devis</Link>
      </div>
      <style>{`
        .wpc-card { min-width:0; width:100%; }
        .wpc-image { display:grid; place-items:center; aspect-ratio:1; background:#fff; border-radius:6px; overflow:hidden; border:1px solid #eef0ec; }
        .wpc-image img { width:100%; height:100%; object-fit:contain; }
        .wpc-ind small { display:block; font-weight:400; font-size:12px; color:#687268; margin-top:2px; }
        .wpc-ph { font-size:13px; color:#687268; }
        .wpc-info { text-align:center; padding:12px 0 0; }
        .wpc-info h3 { margin:0 0 3px; font-size:16px; font-weight:500; line-height:1.3; }
        .wpc-info h3 a { color:inherit; text-decoration:none; }
        .wpc-info h3 a:hover { text-decoration:underline; text-underline-offset:3px; }
        .wpc-info p { margin:0; font-size:15px; font-weight:600; }
        .wpc-link { display:inline-block; margin-top:6px; font-size:13px; color:#2f6b2f; text-underline-offset:3px; }
        .wpc-card a:focus-visible { outline:2px solid #2f6b2f; outline-offset:2px; }
        @media (max-width:640px) { .wpc-info h3 { font-size:15px; } }
      `}</style>
    </div>
  );
}

export function AgroShopCard({ product }: { product: Product }) {
  if (product.id.startsWith('wp-')) return <CatalogueShopCard product={product} />;
  return <HomeProductCard product={product} index={0} showCountdown={false} showScrollText={false} />;
}
