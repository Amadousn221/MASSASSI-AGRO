"use client";

import {
  ActionLink,
  EmptyState,
  PageHeading,
} from "@/components/ui/primitives";
import { products } from "@/features/demo/catalog";
import { Quantity } from "@/features/demo/catalog-view";
import { useSelection } from "@/features/demo/selection";

export default function BasketPage() {
  const { selection, clear } = useSelection();
  const selected = products.filter(
    (product) => (selection[product.sku] ?? 0) > 0,
  );

  return (
    <>
      <PageHeading
        eyebrow="Panier"
        title="Votre sélection"
        description="Maquette interactive. Cette sélection reste en mémoire pendant la navigation et disparaît au rechargement."
      />
      {selected.length === 0 ? (
        <EmptyState title="Votre sélection est vide">
          <p>Ajoutez des références depuis le catalogue.</p>
          <ActionLink href="/catalogue">Explorer les produits</ActionLink>
        </EmptyState>
      ) : (
        <div className="basket-grid">
          <section aria-label="Produits sélectionnés">
            {selected.map((product) => (
              <article className="basket-row" key={product.sku}>
                <div>
                  <h2>{product.name}</h2>
                  <p className="muted">{product.unit}</p>
                </div>
                <Quantity product={product} />
              </article>
            ))}
            <button type="button" className="text-button" onClick={clear}>
              Vider la sélection
            </button>
          </section>
          <aside className="summary-panel">
            <h2>Récapitulatif</h2>
            <p>{selected.length} référence(s)</p>
            <p className="muted">Tarifs, quantités et livraison à confirmer.</p>
            <button className="button" type="button" disabled>
              Envoi indisponible
            </button>
            <p className="small muted">
              Aucune commande réelle ne peut être transmise.
            </p>
          </aside>
        </div>
      )}
    </>
  );
}
