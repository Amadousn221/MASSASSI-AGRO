import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell">
      <div className="hero">
        <p className="eyebrow">Erreur 404</p>
        <h1>Page introuvable.</h1>
        <p>
          <Link href="/">Revenir à l’accueil</Link>
        </p>
      </div>
    </main>
  );
}
