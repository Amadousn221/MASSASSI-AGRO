import { PageHeading } from "@/components/ui/primitives";
import { CatalogView } from "@/features/demo/catalog-view";

export default function CatalogPage() {
  return (
    <>
      <PageHeading
        eyebrow="Catalogue"
        title="Les produits"
        description="Références illustratives. Les prix et disponibilités ne sont pas validés."
      />
      <CatalogView />
    </>
  );
}
