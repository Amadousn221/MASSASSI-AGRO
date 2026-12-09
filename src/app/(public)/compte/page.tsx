import { EmptyState, PageHeading } from "@/components/ui/primitives";

export default function AccountPage() {
  return (
    <>
      <PageHeading
        eyebrow="Espace professionnel"
        title="Mon compte"
        description="Gestion du profil, des coordonnées et de la zone de livraison."
      />
      <EmptyState title="Connexion en préparation">
        <p>
          L'authentification n'est pas encore disponible. Aucune donnée
          personnelle n'est demandée ou enregistrée dans ce prototype.
        </p>
      </EmptyState>
    </>
  );
}
