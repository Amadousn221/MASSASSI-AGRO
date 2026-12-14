'use client';

import { useId, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { formatFcfa, packCount, packNoun, packVolume, type CatalogProduct } from '@/lib/massassi/format';
import { useQuoteStore, quoteTotal, MAX_QTY } from '@/store/quoteStore';
import { useQuoteLines } from '../massassi/useHydrated';

const INITIAL = 8;
type Sort = 'catalogue' | 'prix-asc' | 'prix-desc' | 'nom';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const minPrice = (p: CatalogProduct) => Math.min(...p.variants.map((v) => v.price));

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

const clamp = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.round(n) || 1));

function ProductCard({ product }: { product: CatalogProduct }) {
  const uid = useId();
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const setLine = useQuoteStore((s) => s.setLine);
  const lines = useQuoteLines();

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const inQuote = lines.find((l) => l.variantId === variant.id);
  const volume = packVolume(variant.label, qty);

  const add = () => {
    setLine({ variantId: variant.id, productId: product.id, name: product.name, pack: variant.label, price: variant.price, qty });
    setJustAdded(true);
  };

  return (
    <li className="hm-card">
      <div className="hm-card-photo">
        <Image src={product.image} alt={product.alt} fill sizes="(min-width: 1200px) 22vw, (min-width: 900px) 30vw, (min-width: 560px) 45vw, 104px" />
      </div>
      <div className="hm-card-info">
        <span className="hm-card-cat">{product.category}</span>
        <h3 className="hm-card-name">{product.name}</h3>
        <p className="hm-card-price">
          {formatFcfa(variant.price)}
          <span>/ {packNoun(variant.label)}</span>
        </p>
      </div>
      <div className="hm-card-form">
        <div>
          {product.variants.length > 1 ? (
            <>
              <label className="hm-field-label" htmlFor={`${uid}-pack`}>Conditionnement</label>
              <select
                id={`${uid}-pack`}
                className="hm-select"
                value={variant.id}
                onChange={(e) => { setVariantId(e.target.value); setJustAdded(false); }}
              >
                {product.variants.map((v) => (
                  <option key={v.id} value={v.id}>{v.label} : {formatFcfa(v.price)}</option>
                ))}
              </select>
            </>
          ) : (
            <>
              <span className="hm-field-label">Conditionnement</span>
              <p className="hm-card-pack">{variant.label}</p>
            </>
          )}
        </div>
        <div className="hm-card-actions">
          <Stepper value={qty} onChange={(n) => { setQty(clamp(n)); setJustAdded(false); }} label={`Quantité de ${product.name}`} />
          <button type="button" className="hm-btn hm-btn-ghost" onClick={add}>
            {inQuote ? 'Mettre à jour' : 'Ajouter au devis'}
          </button>
        </div>
        <p className="hm-card-total">
          {packCount(variant.label, qty)}{volume ? `, ${volume}` : ''} : <strong>{formatFcfa(variant.price * qty)}</strong>
        </p>
        <p className="hm-card-state" aria-live="polite">
          {inQuote ? `${justAdded ? 'Ajouté. ' : ''}Dans votre devis : ${packCount(inQuote.pack, inQuote.qty)}` : ''}
        </p>
      </div>
    </li>
  );
}

export function FeaturedCollection({ products }: { products: CatalogProduct[] }) {
  const [cat, setCat] = useState('Tous');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('catalogue');
  const [showAll, setShowAll] = useState(false);
  const lines = useQuoteLines();

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
    return [['Tous', products.length] as const, ...Array.from(counts.entries())];
  }, [products]);

  const results = useMemo(() => {
    const nq = norm(q.trim());
    const list = products.filter((p) => {
      if (cat !== 'Tous' && p.category !== cat) return false;
      if (!nq) return true;
      return norm([p.name, p.category, ...p.variants.map((v) => v.label)].join(' ')).includes(nq);
    });
    const sorted = [...list];
    if (sort === 'prix-asc') sorted.sort((a, b) => minPrice(a) - minPrice(b));
    else if (sort === 'prix-desc') sorted.sort((a, b) => minPrice(b) - minPrice(a));
    else if (sort === 'nom') sorted.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    else sorted.sort((a, b) => a.order - b.order);
    return sorted;
  }, [products, cat, q, sort]);

  const filtering = cat !== 'Tous' || q.trim() !== '';
  const visible = filtering || showAll ? results : results.slice(0, INITIAL);
  const hidden = results.length - visible.length;

  return (
    <section id="catalogue" className="m-section m-white hm" aria-labelledby="hm-cat-title">
      <div className="container-main">
        <div className="hm-head">
          <div className="hm-head-text">
            <p className="m-eyebrow" style={{ margin: 0 }}>Catalogue en gros</p>
            <h2 id="hm-cat-title" className="m-h2">Les prix au sac, au carton et à la bouteille</h2>
            <p className="m-lead">Choisissez le conditionnement et la quantité. Le total se calcule et la ligne rejoint votre demande de devis.</p>
          </div>
          <Link href="/shop" className="m-link">Voir tout le catalogue</Link>
        </div>

        <div className="hm-toolbar">
          <div className="hm-chips" role="group" aria-label="Filtrer par catégorie">
            {categories.map(([name, count]) => (
              <button
                key={name}
                type="button"
                className="hm-chip"
                aria-pressed={cat === name}
                onClick={() => setCat(name)}
              >
                {name}
                <span className="hm-chip-count">{count}</span>
              </button>
            ))}
          </div>
          <div className="hm-tools-right">
            <label className="hm-sr" htmlFor="hm-search">Rechercher un produit</label>
            <input
              id="hm-search"
              type="search"
              className="hm-input hm-search"
              placeholder="Rechercher : oignon, carton…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              autoComplete="off"
            />
            <label className="hm-sr" htmlFor="hm-sort">Trier</label>
            <select id="hm-sort" className="hm-select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="catalogue">Ordre du catalogue</option>
              <option value="prix-asc">Prix croissant</option>
              <option value="prix-desc">Prix décroissant</option>
              <option value="nom">Nom, de A à Z</option>
            </select>
          </div>
        </div>
        <p className="hm-result" aria-live="polite">
          {results.length === 0
            ? 'Aucun produit'
            : `${results.length} produit${results.length > 1 ? 's' : ''}${filtering ? '' : ' au catalogue'}`}
        </p>

        {results.length === 0 ? (
          <div className="hm-empty">
            <p className="hm-lead">
              Aucun produit ne correspond à « {q.trim()} »{cat !== 'Tous' ? ` dans ${cat.toLowerCase()}` : ''}. Décrivez-le dans
              la demande de devis : nous consultons nos fournisseurs.
            </p>
            <button type="button" className="hm-btn hm-btn-ghost" onClick={() => { setQ(''); setCat('Tous'); }}>
              Effacer la recherche
            </button>
          </div>
        ) : (
          <ul className="hm-grid">
            {visible.map((p) => <ProductCard key={p.id} product={p} />)}
          </ul>
        )}

        {hidden > 0 && (
          <div className="hm-more">
            <button type="button" className="hm-btn hm-btn-ghost" onClick={() => setShowAll(true)}>
              Afficher les {hidden} autres produits
            </button>
          </div>
        )}

        {lines.length > 0 && (
          <div className="hm-qbar">
            <p>
              Votre devis : <strong>{lines.length} produit{lines.length > 1 ? 's' : ''}, {formatFcfa(quoteTotal(lines))}</strong>
            </p>
            <a href="#devis" className="hm-btn hm-btn-primary">Finaliser la demande</a>
          </div>
        )}
      </div>
    </section>
  );
}
