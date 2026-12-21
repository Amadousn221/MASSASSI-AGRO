/*
  Catalogue public WordPress (plugin massassi-b2b ≥ 0.2.0) — contrat côté site.
  Aucun champ privé n'existe dans ces types : prix d'achat, fournisseur, marge et notes internes ne sont ni lus ni transmis.
*/
export type CatalogueRoute = 'order' | 'quote' | 'none';
export type CatalogueStatus = 'commande_directe' | 'prix_sur_demande' | 'indisponible';

export type PublicCatalogueItem = {
  code: string; // MA-C-001
  name: string;
  commercialStatus: CatalogueStatus;
  route: CatalogueRoute; // décidé par le serveur WordPress : le site n'en déduit rien
  availability: string;
  availabilityNote: string;
  origin: string;
  grade: string;
  pack: { unit: string; qty: string; contentUnit: string; label: string };
  minOrderQty: number | null;
  /** Renseigné uniquement si route === 'order' ET strictement positif ; sinon null (jamais 0). */
  priceFcfa: number | null;
  categories: { slug: string; name: string; family: string }[];
  /** Texte brut rédigé par MASSASSI (jamais de HTML). */
  summary: string;
  description: string;
  /** Relevé indicatif du marché (information, jamais un prix de vente ni un prix achetable) ; null si absent. */
  /** Prix provisoire saisi dans WordPress (fiche non vendable en direct) : affiché à titre indicatif, jamais achetable. */
  listPrice: { fcfa: number; unit: string } | null;
  indicativePrice: { fcfa: number; unit: string; date: string } | null;
  image: { url: string; alt: string; caption: string; width: number; height: number } | null;
};

export type PublicCatalogue = {
  items: PublicCatalogueItem[];
  categories: { slug: string; name: string; family: string }[];
  total: number;
};
