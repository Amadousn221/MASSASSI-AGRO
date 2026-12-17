'use client';

import Link from 'next/link';
import { HomeProductCard } from './HomeProductCard';
import type { Product } from '@/types/product';
import { MAX_QTY } from '@/store/quoteStore';

const INITIAL = 8;


/* Sélecteur de quantité partagé avec le formulaire de devis */
export function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="hm-stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Diminuer la quantité">−</button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_QTY}
        value={value}
        aria-label="Quantité"
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          onChange(Number.isFinite(n) ? n : 1);
        }}
        onFocus={(e) => e.target.select()}
      />
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Augmenter la quantité">+</button>
    </div>
  );
}

export function FeaturedCollection({ products }: { products: Product[] }) {
  const visible = products.slice(0, INITIAL);


  return (
    <section id="catalogue" className="m-section m-white hm" aria-labelledby="hm-cat-title">
      <div className="container-main">
        <div className="hm-head">
          <div className="hm-head-text">
            <p className="m-eyebrow" style={{ margin: 0 }}>Cette semaine</p>
            <h2 id="hm-cat-title" className="m-h2">Les offres de la semaine</h2>
            <p className="m-lead">Prix affichés en FCFA, mis à jour régulièrement. Choisissez vos produits et précisez les quantités dans le formulaire de commande.</p>
          </div>
          <Link href="/shop" className="m-link">Voir tout le catalogue</Link>
        </div>

        <ul className="hm-grid-fixed">
          {visible.map((p, index) => <li key={p.id}><HomeProductCard product={p} index={index} showCountdown={false} showScrollText={false} /></li>)}
        </ul>
        

      </div>
    <style jsx global>{`
  #catalogue .hm-grid-fixed {
    display: grid !important;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 32px 24px;
    overflow: visible !important;
    grid-auto-flow: row !important;
    grid-auto-columns: auto !important;
    width: 100%;
    padding: 0;
    margin: 0;
    list-style: none;
  }

  #catalogue .hm-grid-fixed > li {
    width: 100%;
    min-width: 0;
    max-width: none;
  }

  @media (max-width: 899px) {
    #catalogue .hm-grid-fixed {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 639px) {
    #catalogue .hm-grid-fixed {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
     grid-auto-flow: row !important;
     overflow: visible !important;
     scroll-snap-type: none !important;
      gap: 24px 16px;
    }
  }
`}</style>
    </section>
  );
}
