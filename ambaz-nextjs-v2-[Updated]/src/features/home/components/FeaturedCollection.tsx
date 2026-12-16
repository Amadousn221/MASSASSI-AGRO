'use client';

import { useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { formatFcfa, type CatalogProduct } from '@/lib/massassi/format';
import { useQuoteStore, MAX_QTY } from '@/store/quoteStore';

const INITIAL = 10;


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

/* Commander : ajoute le premier conditionnement (1 unité) à la liste de devis, puis ouvre le formulaire. */
function ProductCard({ product }: { product: CatalogProduct }) {
  const addIfMissing = useQuoteStore((s) => s.addIfMissing);
  const v = product.variants[0];
  const multiplePrices = new Set(product.variants.map((x) => x.price)).size > 1;
  const minPrice = Math.min(...product.variants.map((x) => x.price));
  const units = Array.from(new Set(product.variants.map((x) => (x.label || '').trim().split(/\s+/)[0].toLowerCase()).filter(Boolean)));
  const unitText = units.length ? 'par ' + units.join(' ou ') : '';

  const order = () => {
    addIfMissing({ variantId: v.id, productId: product.id, name: product.name, pack: v.label, price: v.price, qty: 1 });
    document.getElementById('commande')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <li className="hm-card">
      <div className="hm-card-photo">
        <Image src={product.image} alt={product.alt} fill sizes="(min-width: 900px) 22vw, (min-width: 560px) 45vw, 104px" />
      </div>
      <div className="hm-card-info">
        <span className="hm-card-cat">{product.category}</span>
        <h3 className="hm-card-name">{product.name}</h3>
        <p className="hm-card-price">
          {multiplePrices && <span>à partir de</span>}
          {formatFcfa(minPrice)}
          {unitText && <span className="hm-card-unit"> {unitText}</span>}
        </p>
      </div>
      <div className="hm-card-form">
        <button type="button" className="hm-btn hm-btn-ghost hm-card-order" onClick={order} aria-label={`Commander ${product.name}`}>
          Commander
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

export function FeaturedCollection({ products }: { products: CatalogProduct[] }) {
  const visible = products.slice(0, INITIAL);
  const track = useRef<HTMLUListElement>(null);
  const scrollBy = (dir: number) => { const el = track.current; if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' }); };

  return (
    <section id="catalogue" className="m-section m-white hm" aria-labelledby="hm-cat-title">
      <div className="container-main">
        <div className="hm-head">
          <div className="hm-head-text">
            <p className="m-eyebrow" style={{ margin: 0 }}>Cette semaine</p>
            <h2 id="hm-cat-title" className="m-h2">Les offres de la semaine</h2>
            <p className="m-lead">Prix de référence en FCFA. Commander ajoute le produit à votre commande : vous précisez les quantités dans le formulaire.</p>
          </div>
          <Link href="/shop" className="m-link">Voir tout le catalogue</Link>
        </div>

        <ul className="hm-grid" ref={track}>
          {visible.map((p) => <ProductCard key={p.id} product={p} />)}
        </ul>
        <div className="hm-slider-nav" style={{ marginTop: 24 }}>
          <button type="button" className="hm-slider-btn" onClick={() => scrollBy(-1)} aria-label="Produits précédents"><ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" /></button>
          <button type="button" className="hm-slider-btn" onClick={() => scrollBy(1)} aria-label="Produits suivants"><ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" /></button>
        </div>

      </div>
    </section>
  );
}
