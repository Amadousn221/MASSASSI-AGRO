'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useProducts } from '@/features/products/hooks/useProducts';
import { GroceryProductCard } from './GroceryProductCard';

const tabs = [
  { id: 'all', label: 'Tous', category: undefined },
  { id: 'fruits', label: 'Fruits', category: 'Fresh Fruits' },
  { id: 'vegetables', label: 'Légumes', category: 'Vegetables' },
  { id: 'grocery', label: 'Épicerie', category: 'Grocery' },
] as const;

export function GroceryFeaturedProducts() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]['id']>('all');
  const category = tabs.find((tab) => tab.id === activeTab)?.category;
  const { data, isLoading, isError, refetch } = useProducts(
    { page: 1, limit: 8, category },
    { endpoint: '/api/grocery-products' },
  );
  const products = data?.products ?? [];
  const catalogueHref = category
    ? '/grocery/shop?category=' + encodeURIComponent(category)
    : '/grocery/shop';

  return (
    <section className="gfp-section" aria-labelledby="gfp-title">
      <div className="field-wrap">
        <div className="gfp-heading-row">
          <h2 className="gfp-heading" id="gfp-title">
            Des fruits et légumes pour votre activité
          </h2>
          <div className="gfp-tabs" role="group" aria-label="Filtrer par catégorie">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`gfp-tab ${activeTab === tab.id ? 'is-active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="gfp-preview-note home-copy">
          <p>Oignons, pommes de terre, fruits et autres produits : consultez notre catalogue pour préparer votre prochain approvisionnement.</p>
          <p>Selon les produits, les marchandises sont proposées en sacs, caisses ou autres conditionnements disponibles auprès de nos fournisseurs. Vous pouvez réunir plusieurs produits dans une même demande.</p>
          <p>Les prix et les disponibilités évoluent selon le marché. Ils vous sont confirmés dans notre proposition avant toute validation.</p>
        </div>
        <div className="gfp-grid" aria-live="polite" aria-busy={isLoading} key={activeTab}>
          {isLoading ? (
            <p className="gfp-empty" role="status">
              Chargement des produits…
            </p>
          ) : isError ? (
            <p className="gfp-empty" role="status">
              Le catalogue est temporairement indisponible.{' '}
              <button className="field-link" onClick={() => void refetch()}>
                Réessayer
              </button>
            </p>
          ) : products.length === 0 ? (
            <p className="gfp-empty" role="status">
              Aucun produit dans cette catégorie pour le moment.
            </p>
          ) : (
            products.map((product) => (
              <div className="gfp-featured-item" key={product.id}>
                <GroceryProductCard product={product} />
              </div>
            ))
          )}
        </div>
        <div className="gfp-view-all-wrap">
          <Link href={catalogueHref} className="gfp-view-all">
            Voir les produits <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <style>{`
        .gfp-preview-note { font-size: 13px; color: #58635b; margin: -18px 0 24px; }
        .gfp-featured-item .gfp-card { height: 100%; display: flex; flex-direction: column; }
        .gfp-featured-item .gfp-card-info { text-align: center; flex: 1; display: flex; flex-direction: column; }
        .gfp-featured-item .gfp-card-name { white-space: normal; overflow-wrap: anywhere; }
        .gfp-featured-item .gfp-card-price { justify-content: center; flex: 1; }
        .gfp-featured-item .gfp-quick-add { border-radius: 40px; text-decoration: none; }
        .gfp-tab:focus-visible { outline: 2px solid #206b49; outline-offset: 4px; }
        .gfp-heading-row {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 16px;
          margin-bottom: 36px;
        }
        /* Mobile-only: center-justify the wrapped tab rows */
        @media (max-width: 749px) {
          .gfp-tabs { justify-content: center; gap: 16px; }
        }
        .gfp-heading {
          font-size: 26px;
          font-weight: 700;
          color: #222;
          letter-spacing: -0.2px;
        }

        .gfp-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 32px;
        }
        .gfp-tab {
          position: relative;
          font-size: 16px;
          font-weight: 400;
          color: #1B8057;
          padding: 8px 0;
          background: none;
          border: none;
          cursor: pointer;
          transition: color 200ms ease;
        }
        .gfp-tab::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: -2px;
          height: 1.5px;
          background: #14623F;
          transform: scaleX(0);
          transform-origin: center;
          transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .gfp-tab:hover { color: #1B8057; }
        .gfp-tab.is-active { color: #1B8057; font-weight: 500; }
        .gfp-tab.is-active::after { transform: scaleX(1); }

        .gfp-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }
        .gfp-grid > * {
          min-width: 0;
        }
        .gfp-empty {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 20px;
          color: #888;
          font-size: 14px;
          background-color: #f9f9f9;
          border-radius: 10px;
        }

        .gfp-view-all-wrap {
          text-align: center;
          margin-top: 36px;
        }
        .gfp-view-all {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-width: 150px;
          justify-content: center;
          font-size: 14px;
          font-weight: 500;
          color: #222;
          padding: 10px 24px;
          border: 1.5px solid #222;
          border-radius: 40px;
          text-decoration: none;
          background-color: #fff;
          cursor: pointer;
          transition: background-color 250ms ease, border-color 250ms ease, color 250ms ease, transform 250ms ease;
        }
        .gfp-view-all:hover:not(:disabled) {
          background-color: #1B8057;
          border-color: #1B8057;
          color: #fff;
          transform: translateY(-1px);
        }
        .gfp-view-all.is-loading {
          background-color: #1B8057;
          border-color: #1B8057;
          color: #fff;
          cursor: wait;
        }
        .gfp-view-all:disabled { opacity: 1; }

        .gfp-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.35);
          border-top-color: #fff;
          border-radius: 50%;
          animation: gfpSpin 0.7s linear infinite;
          display: inline-block;
        }

        @keyframes gfpFadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes gfpSpin {
          to { transform: rotate(360deg); }
        }

        @media (min-width: 750px) {
          .gfp-heading-row {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 12px;
            margin-bottom: 48px;
          }
          .gfp-heading { font-size: 28px; }
          .gfp-grid { grid-template-columns: repeat(3, 1fr); gap: 18px; }
        }

        @media (min-width: 992px) {
          .gfp-heading-row { margin-bottom: 56px; }
          .gfp-heading { font-size: 30px; }
          .gfp-grid { grid-template-columns: repeat(4, 1fr); gap: 20px; }
          .gfp-tab { font-size: 18px; }
          .gfp-tabs { gap: 40px; }
        }

        @media (min-width: 1200px) {
          .gfp-heading { font-size: 32px; }
        }
      `}</style>
    </section>
  );
}
