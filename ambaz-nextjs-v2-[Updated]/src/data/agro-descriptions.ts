/* Descriptions des produits MASSASSI-AGRO : le produit et la qualité, sans recettes ni conditions de vente.
   short : texte sous le prix. long : onglet « Description ».
   Les caractéristiques viennent des données du site (choix, calibres, conditionnements) et de l'indication
   du responsable : oignons et pommes de terre peuvent aussi provenir de Hollande.
   À compléter avec les origines, calibres et saisons réels de chaque produit. */

const QUALITY =
  'Nous tenons compte des caractéristiques du produit et de vos exigences de qualité lors de la recherche auprès de nos fournisseurs, et nous vérifions la disponibilité avant de confirmer votre commande.';

const items: Record<string, string> = {
  oignons:
    'Oignons proposés en 1er et 2ème choix, pour l’approvisionnement des commerçants, distributeurs et professionnels de la restauration. Conditionnement en sacs de 25 kg, selon les arrivages.',
  'pomme-de-terre':
    'Pommes de terre de table, adaptées à la restauration et à la distribution en gros. Conditionnement en sacs de 25 kg.',
  clementine:
    'Clémentines proposées en plusieurs calibres (1/2/3/4 et 5/6) et en plusieurs conditionnements, en cartons et en caisses.',
  mandarine: 'Mandarines destinées aux commerçants, distributeurs et professionnels de la restauration, proposées en cartons de 11 kg.',
  orange: 'Oranges de table, présentées en cartons de 15 Kg.',
  pomme: 'Pommes de table, présentées en cartons de 19 Kg.',
  'raisin-rouge-vert-sans-pepins': 'Raisin rouge et vert sans pépins, présenté en cartons de 11 boîtes.',
  'raisin-rouge': 'Raisin rouge de table, présenté en cartons de 16 Kg.',
  kiwi: 'Kiwis présentés en cartons de 6 Kg.',
  grenade: 'Grenades présentées en caisses de 20 Kg.',
  prune: 'Prunes présentées en cartons de 10 Kg.',
  'poivron-jaune-rouge': 'Poivrons jaunes et rouges, présentés en caisses de 5 Kg.',
  carotte: 'Carottes présentées en sacs de 25 Kg.',
  gingembre: 'Gingembre présenté en cartons de 10 Kg.',
  tamarin: 'Tamarin présenté en cartons de 10 Kg.',
  mil: 'Mil présenté en sacs de 50 Kg.',
  miel: 'Miel présenté en bouteilles de 1 L et de 5 L.',
  'huile-d-olive': 'Huile d’olive présentée en bouteilles de 1 L et de 5 L.',
  touloucouna: 'Huile de touloucouna présentée en bouteilles de 1 L et de 5 L.',
};

export const agroDescriptions: Record<string, { short: string; long: string }> = Object.fromEntries(
  Object.entries(items).map(([slug, text]) => [slug, { short: text, long: QUALITY }]),
);

/* Origines indiquées par le responsable ; n'afficher une origine que si elle est confirmée. */
export const agroOrigins: Record<string, string> = {
  oignons: 'Hollande possible, selon les arrivages',
  'pomme-de-terre': 'Hollande possible, selon les arrivages',
};
