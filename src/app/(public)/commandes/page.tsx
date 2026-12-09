import {
  ActionLink,
  EmptyState,
  PageHeading,
} from "@/components/ui/primitives";

export default function OrdersPage() {
  return (
    <>
      <PageHeading
        eyebrow="Espace professionnel"
        title="Mes commandes"
        description="Aperçu de l’historique et du suivi des commandes."
      />
      <EmptyState title="Aucune commande">
        <p>
          L’historique sera disponible après intégration des comptes et du
          moteur de commande.
        </p>
        <ActionLink href="/catalogue">Voir le catalogue</ActionLink>
      </EmptyState>
    </>
  );
}
