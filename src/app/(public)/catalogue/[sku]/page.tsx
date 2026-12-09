import { notFound } from "next/navigation";
import { ActionLink, PageHeading } from "@/components/ui/primitives";
import { ProductArt } from "@/components/ui/product-art";
import { products } from "@/features/demo/catalog";
import { Quantity } from "@/features/demo/catalog-view";

export function generateStaticParams() {
  return products.map((product) => ({ sku: product.sku }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ sku: string }>;
}) {
  const { sku } = await params;
  const product = products.find((item) => item.sku === sku);
  if (!product) notFound();

  return (
    <>
      <ActionLink href="/catalogue" secondary>
        Retour au catalogue
      </ActionLink>
      <div className="detail-grid">
        <div className="product-image detail-image">
          <ProductArt kind={product.illustration} />
        </div>
        <div>
          <PageHeading
            eyebrow={product.category + " · " + product.sku}
            title={product.name}
            description="Produit de démonstration. Aucun stock ni prix commercial confirmé."
          />
          <dl className="detail-facts">
            <div>
              <dt>Conditionnement</dt>
              <dd>{product.unit}</dd>
            </div>
            <div>
              <dt>Tarif</dt>
              <dd>À confirmer</dd>
            </div>
            <div>
              <dt>Disponibilité</dt>
              <dd>Non renseignée</dd>
            </div>
          </dl>
          <Quantity product={product} />
          <ActionLink href="/panier">Voir ma sélection</ActionLink>
        </div>
      </div>
    </>
  );
}
