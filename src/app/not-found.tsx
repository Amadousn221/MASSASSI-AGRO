import { ActionLink, PageHeading } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <main className="standalone">
      <PageHeading
        eyebrow="Erreur 404"
        title="Page introuvable"
        description="Cette page n’existe pas ou n’est plus disponible."
      />
      <ActionLink href="/">Revenir à l’accueil</ActionLink>
    </main>
  );
}
