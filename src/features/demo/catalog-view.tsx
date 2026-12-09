"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/primitives";
import { ProductArt } from "@/components/ui/product-art";
import {
  categories,
  filterProducts,
  type Category,
  type Product,
} from "./catalog";
import { useSelection } from "./selection";

export function Quantity({ product }: { product: Product }) {
  const { selection, change } = useSelection();
  const count = selection[product.sku] ?? 0;

  return (
    <div className="quantity">
      <button
        type="button"
        disabled={count === 0}
        onClick={() => change(product.sku, -1)}
        aria-label={"Retirer un conditionnement de " + product.name}
      >
        −
      </button>
      <output aria-label={"Quantité de " + product.name}>{count}</output>
      <button
        type="button"
        disabled={count >= 999}
        onClick={() => change(product.sku, 1)}
        aria-label={"Ajouter un conditionnement de " + product.name}
      >
        +
      </button>
    </div>
  );
}

export function CatalogView() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("Tous");
  const visible = filterProducts(query, category);

  return (
    <>
      <div className="catalog-tools">
        <label className="search-label">
          <span>Rechercher un produit</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex. oignon"
          />
        </label>
        <div className="filter-row" aria-label="Catégories">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <p className="result-count" aria-live="polite">
        {visible.length} référence(s) de démonstration
      </p>
      {visible.length === 0 ? (
        <EmptyState title="Aucun produit trouvé">
          <p>Essayez une autre recherche ou une autre catégorie.</p>
        </EmptyState>
      ) : (
        <div className="product-grid">
          {visible.map((product) => (
            <article className="product-card" key={product.sku}>
              <Link href={"/catalogue/" + product.sku}>
                <div className="product-image">
                  <ProductArt kind={product.illustration} />
                </div>
                <h2>{product.name}</h2>
              </Link>
              <p className="muted">{product.unit} · Tarif à confirmer</p>
              <Quantity product={product} />
            </article>
          ))}
        </div>
      )}
    </>
  );
}
