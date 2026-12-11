import { Draft } from './Draft';
export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ produit?: string; profil?: string }>;
}) {
  const { produit, profil } = await searchParams;
  return (
    <article className="field guide">
      <header>
        <div className="field-wrap">
          <p className="field-label">Contact professionnel</p>
          <h1>Préparer votre demande</h1>
          <p>
            Le canal de contact n’est pas encore ouvert. Vous pouvez copier votre brouillon pour le
            conserver. Aucune information saisie ici n’est transmise à MASSASSI-AGRO.
          </p>
        </div>
      </header>
      <div className="field-wrap field-split draft">
        <div>
          <h2>Les précisions utiles</h2>
          <p>
            Indiquez les produits, les quantités par format et la fréquence souhaitée. Pour une offre
            fournisseur, ajoutez la provenance et les périodes de disponibilité.
          </p>
          <p>Zone du projet · Dakar, Sénégal. Les secteurs de livraison restent à confirmer.</p>
        </div>
        <Draft
          key={String(profil) + produit}
          supplier={profil === 'fournisseur'}
          product={typeof produit === 'string' ? produit.slice(0, 150) : ''}
        />
      </div>
    </article>
  );
}
