import Link from "next/link";

export default function HomePage() {
  return (
    <div className="shell">
      <header className="header">
        <Link className="brand" href="/" aria-label="MASSASSI-AGRO, accueil">
          MASSASSI<span>AGRO</span>
        </Link>
        <span className="status">En développement</span>
      </header>
      <main className="hero">
        <p className="eyebrow">Plateforme professionnelle · Sénégal</p>
        <h1>La distribution agricole, autrement.</h1>
        <p className="intro">
          Un espace de commande et de suivi destiné aux professionnels de la
          distribution agricole est en préparation.
        </p>
        <section className="milestone" aria-labelledby="milestone-title">
          <h2 id="milestone-title">Socle technique V0.1</h2>
          <p>
            Le catalogue, les commandes et le suivi des livraisons ne sont pas
            encore disponibles.
          </p>
        </section>
      </main>
      <footer>MASSASSI-AGRO · Version de développement</footer>
    </div>
  );
}
