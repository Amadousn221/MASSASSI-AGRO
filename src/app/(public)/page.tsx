import Link from "next/link";
import { ActionLink } from "@/components/ui/primitives";
import { ProductArt } from "@/components/ui/product-art";
import { products } from "@/features/demo/catalog";

export default function HomePage() {
  return (
    <>
      <section className="home-hero">
        <div>
          <p className="eyebrow">Approvisionnement professionnel</p>
          <h1>Des produits agricoles pour votre activité.</h1>
          <p className="hero-description">
            Un espace pour préparer vos besoins, consulter les produits et
            organiser vos approvisionnements.
          </p>
          <ActionLink href="/catalogue">Explorer le catalogue</ActionLink>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-tile art-large">
            <ProductArt kind="onion" />
          </div>
          <div className="art-tile">
            <ProductArt kind="orange" />
          </div>
          <div className="art-tile">
            <ProductArt kind="tomato" />
          </div>
        </div>
      </section>
      <section className="section-block">
        <div className="section-heading">
          <h2>Explorer les produits</h2>
          <Link href="/catalogue">Tout le catalogue</Link>
        </div>
        <div className="product-grid">
          {products.slice(0, 4).map((product) => (
            <Link
              key={product.sku}
              className="product-preview"
              href={"/catalogue/" + product.sku}
            >
              <div className="product-image">
                <ProductArt kind={product.illustration} />
              </div>
              <h3>{product.name}</h3>
              <p className="muted">{product.unit} · Tarif à confirmer</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="section-block process">
        <div>
          <p className="eyebrow">Notre fonctionnement envisagé</p>
          <h2>Un approvisionnement organisé autour de vos besoins.</h2>
        </div>
        <ol>
          <li>
            <strong>01</strong>
            <span>Préparer votre sélection</span>
          </li>
          <li>
            <strong>02</strong>
            <span>Confirmer les conditions avec notre équipe</span>
          </li>
          <li>
            <strong>03</strong>
            <span>Planifier le retrait ou la livraison</span>
          </li>
        </ol>
      </section>
    </>
  );
}
