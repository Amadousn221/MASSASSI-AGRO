'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { formatFcfa } from '@/lib/massassi/format';
import { englishCartName, englishCategory } from '@/features/english/copy';
import { useHydrated } from '@/features/home/massassi/useHydrated';
import { useMassassiFavorites } from '@/store/massassiFavorites';

export function MassassiFavoritesPage({ english = false }: { english?: boolean }) {
  const ready = useHydrated();
  const items = useMassassiFavorites((state) => state.items);
  const remove = useMassassiFavorites((state) => state.remove);
  const shopHref = english ? '/en/products' : '/shop';
  return <section className="container-main ma-favorites">
    <h1>{english ? 'Your favourites' : 'Vos favoris'}</h1>
    {ready && items.length ? <div className="ma-favorites-grid">{items.map((item) => <article key={item.id}>
      <Link className="ma-favorites-image" href={`${english ? '/en/products' : '/products'}/${item.slug}`}><Image src={item.image} alt={item.name} fill sizes="(max-width: 600px) 50vw, 25vw" /></Link>
      <p>{english ? englishCategory(item.category) : item.category}</p>
      <h2><Link href={`${english ? '/en/products' : '/products'}/${item.slug}`}>{english ? englishCartName(item.id, item.name) : item.name}</Link></h2>
      <strong>{formatFcfa(item.price)}</strong>
      <div><Link href={`${english ? '/en/products' : '/products'}/${item.slug}`}>{english ? 'View product' : 'Voir le produit'} →</Link><button type="button" onClick={() => remove(item.id)} aria-label={english ? `Remove ${item.name} from favourites` : `Retirer ${item.name} des favoris`}><Heart size={19} fill="currentColor" /></button></div>
    </article>)}</div> : <div className="ma-favorites-empty"><p>{english ? 'No favourites yet. Save products as you browse the catalogue.' : 'Aucun favori pour le moment. Enregistrez des produits depuis le catalogue.'}</p><Link href={shopHref}>{english ? 'Browse products' : 'Voir les produits'}</Link></div>}
    <style>{`
      .ma-favorites { padding-block: 56px 90px; }
      .ma-favorites h1 { margin: 0 0 32px; font-size: clamp(34px,4vw,50px); }
      .ma-favorites-grid { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 28px; }
      .ma-favorites-grid article { min-width: 0; }
      .ma-favorites-image { position: relative; display: block; aspect-ratio: 1; }
      .ma-favorites-image img { object-fit: contain; }
      .ma-favorites-grid p { margin: 10px 0 4px; color: #667064; }
      .ma-favorites-grid h2 { margin: 0 0 8px; font-size: 21px; }
      .ma-favorites-grid a { color: #141414; text-decoration: none; }
      .ma-favorites-grid article > div { display: flex; align-items: center; justify-content: space-between; margin-top: 16px; }
      .ma-favorites-grid article > div button { border: 0; background: none; color: #2f6b2f; cursor: pointer; }
      .ma-favorites-empty a { color: #2f6b2f; }
      @media(max-width:800px) { .ma-favorites-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
    `}</style>
  </section>;
}
