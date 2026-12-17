'use client';

import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { formatFcfa, type CatalogProduct } from '@/lib/massassi/format';
import { useQuoteStore, MAX_QTY } from '@/store/quoteStore';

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

/* La fiche produit et l'ajout rapide sont deux actions indépendantes. */
function ProductCard({ product }: { product: CatalogProduct }) {
  const addLine = useQuoteStore((s) => s.addLine);
  const [choosingPack, setChoosingPack] = useState(false);
  const [variantId, setVariantId] = useState('');
  const lowest = product.variants.reduce<(typeof product.variants)[number] | undefined>(
    (best, variant) => !best || variant.price < best.price ? variant : best, undefined,
  );
  const selected = product.variants.find((variant) => variant.id === variantId);
  const displayVariant = selected ?? lowest;
  const unit = displayVariant?.label.trim().split(/\s+/)[0].toLowerCase();
  const href = `/products/${product.slug}`;

  const quickAdd = () => {
    if (product.variants.length > 1 && !choosingPack) {
      setChoosingPack(true);
      return;
    }
    const variant = product.variants.length === 1 ? lowest : selected;
    if (!variant) return;
    addLine({ variantId: variant.id, productId: product.id, name: product.name, pack: variant.label, price: variant.price, qty: 1, image: product.image, slug: product.slug });
    setChoosingPack(false);
    setVariantId('');
  };

  return (
    <li className="hm-card">
      <Link href={href} className="hm-card-photo hm-card-detail-photo" aria-label={`Voir ${product.name}`}>
        <Image src={product.image} alt={product.alt} fill sizes="(min-width: 900px) 22vw, (min-width: 560px) 30vw, 45vw" />
      </Link>
      <div className="hm-card-info">
        <span className="hm-card-cat">{product.category}</span>
        <h3 className="hm-card-name"><Link href={href}>{product.name}</Link></h3>
        {displayVariant && <p className="hm-card-price">
          {formatFcfa(displayVariant.price)}
          {unit && <span className="hm-card-unit"> par {unit}</span>}
        </p>}
      </div>
      <div className="hm-card-form hm-card-quick-actions">
        {choosingPack && (
          <div className="hm-quick-pack">
            <label htmlFor={`hm-pack-${product.id}`}>Conditionnement</label>
            <select id={`hm-pack-${product.id}`} value={variantId} onChange={(event) => setVariantId(event.target.value)}>
              <option value="">Choisir</option>
              {product.variants.map((variant) => (
                <option key={variant.id} value={variant.id}>{variant.label} — {formatFcfa(variant.price)}</option>
              ))}
            </select>
          </div>
        )}
        <button type="button" className="hm-btn hm-btn-ghost hm-card-order" onClick={quickAdd} disabled={!lowest || (choosingPack && !selected)} aria-label={`${choosingPack ? 'Ajouter au panier' : 'Ajout rapide'} : ${product.name}`}>
          {choosingPack ? 'Ajouter au panier' : 'Ajout rapide'}
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
        {choosingPack && <button type="button" className="hm-card-detail-link" onClick={() => { setChoosingPack(false); setVariantId(''); }}>Annuler</button>}
        <Link href={href} className="hm-card-detail-link">Voir le produit <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" /></Link>
      </div>
    </li>
  );
}

export function FeaturedCollection({ products }: { products: CatalogProduct[] }) {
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
          {visible.map((p) => <ProductCard key={p.id} product={p} />)}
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

  #catalogue .hm-grid-fixed > .hm-card {
    width: 100%;
    min-width: 0;
    max-width: none;
  }

  #catalogue .hm-card-detail-photo { display: block; }
  #catalogue .hm-card-name a { color: inherit; text-decoration: none; }
  #catalogue .hm-card-name a:hover { text-decoration: underline; text-underline-offset: 3px; }
  #catalogue .hm-card-quick-actions { gap: 2px; align-items: flex-start; }
  #catalogue .hm-card-detail-link {
    display: inline-flex; align-items: center; gap: 6px; min-height: 36px;
    color: var(--hm-ink, #1a1a1a); font-size: 13px; font-weight: 500;
    background: none; border: 0; padding: 0; text-decoration: none; text-align: left; cursor: pointer;
  }
  #catalogue .hm-card-detail-link:hover { text-decoration: underline; text-underline-offset: 3px; }
  #catalogue .hm-card-quick-actions .hm-card-order { width: auto; min-height: 36px; justify-content: flex-start; padding-inline: 0; }
  #catalogue .hm-quick-pack { display: grid; gap: 4px; width: 100%; min-width: 0; margin-bottom: 4px; font-size: 13px; }
  #catalogue .hm-quick-pack select { width: 100%; min-width: 0; min-height: 44px; padding: 6px; background: #fff; color: var(--hm-ink, #1a1a1a); border: 1px solid var(--hm-line, #ddd); border-radius: 4px; font: inherit; }
  #catalogue .hm-card a:focus-visible, #catalogue .hm-card button:focus-visible, #catalogue .hm-card select:focus-visible { outline: 2px solid var(--hm-accent, #2f6b2f); outline-offset: 3px; }
  @media (max-width: 639px) {
    #catalogue .hm-card-detail-link, #catalogue .hm-card-quick-actions .hm-card-order { min-height: 44px; }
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
