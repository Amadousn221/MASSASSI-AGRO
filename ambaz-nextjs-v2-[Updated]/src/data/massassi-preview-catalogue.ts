import type { Product } from '@/types/product';

// Private development catalogue: exact references from 13-catalogue-indicatif.csv.
// External visual references are illustrative and require visual/licence verification.
// They are never loaded in a production build. No commercial price or stock is published.
type PreviewRow = {
  sku: string;
  name: string;
  slug: string;
  pack: string;
  price: number;
  category: string;
  qty: number;
  unit: string;
  photo?: string;
  source?: string;
};
const rows: PreviewRow[] = [
  {
    "sku": "MA-001",
    "name": "Oignons 1er choix — sac de 25 kg",
    "slug": "oignons-1er-choix-sac-25-kg",
    "pack": "Sac 25 kg, 1er choix",
    "price": 12000,
    "category": "Vegetables",
    "qty": 25,
    "unit": "kg",
    "photo": "https://baykat.sn/wp-content/uploads/2025/05/WhatsApp-Image-2025-05-06-a-12.01.07_e162ded0.jpg",
    "source": "https://baykat.sn/annonce/des-sacs-doignons-disponibles-a-5-000f-sac-de-25kg/"
  },
  {
    "sku": "MA-002",
    "name": "Oignons 2e choix — sac de 25 kg",
    "slug": "oignons-2e-choix-sac-de-25-kg",
    "pack": "Sac 25 kg, 2ème choix",
    "price": 10000,
    "category": "Vegetables",
    "qty": 25,
    "unit": "kg",
    "photo": "https://baykat.sn/wp-content/uploads/2026/10/WhatsApp-Image-2026-10-15-at-13.02.43.jpeg",
    "source": "https://baykat.sn/annonce/des-sacs-doignons-importes-de-25kg-sont-disponibles-a-14500f-sac/"
  },
  {
    "sku": "MA-003",
    "name": "Pomme de terre — Sac 25 kg",
    "slug": "pomme-de-terre-sac-25-kg",
    "pack": "Sac 25 kg",
    "price": 12000,
    "category": "Vegetables",
    "qty": 25,
    "unit": "kg",
    "photo": "https://baykat.sn/wp-content/uploads/2026/02/WhatsApp-Image-2026-01-29-at-14.09.00.jpeg",
    "source": "https://baykat.sn/annonce/des-sacs-de-pomme-de-terre-de-25kg-sont-disponibles-a-8-500f-sac/"
  },
  {
    "sku": "MA-004",
    "name": "Clémentine — Carton 11 kg",
    "slug": "clementine-carton-11-kg",
    "pack": "Carton 11 kg",
    "price": 12500,
    "category": "Fresh Fruits",
    "qty": 11,
    "unit": "kg",
    "photo": "https://darousalam-business.com/public/uploads/produits/PHOTO-2026-05-22-17-00-34-6a106f92d69e5.jpg",
    "source": "https://darousalam-business.com/?p=4&page=catalogue"
  },
  {
    "sku": "MA-005",
    "name": "Clémentine — Carton 10 kg calibre 1/2/3/4",
    "slug": "clementine-carton-10-kg-calibre-1-2-3-4",
    "pack": "Carton 10 kg calibre 1/2/3/4",
    "price": 12000,
    "category": "Fresh Fruits",
    "qty": 10,
    "unit": "kg",
    "photo": "https://darousalam-business.com/public/uploads/produits/PHOTO-2026-05-22-17-00-34-6a106f92d69e5.jpg",
    "source": "https://darousalam-business.com/?p=4&page=catalogue"
  },
  {
    "sku": "MA-006",
    "name": "Clémentine — Carton 10 kg calibre 5/6",
    "slug": "clementine-carton-10-kg-calibre-5-6",
    "pack": "Carton 10 kg calibre 5/6",
    "price": 11000,
    "category": "Fresh Fruits",
    "qty": 10,
    "unit": "kg",
    "photo": "https://darousalam-business.com/public/uploads/produits/PHOTO-2026-05-22-17-00-34-6a106f92d69e5.jpg",
    "source": "https://darousalam-business.com/?p=4&page=catalogue"
  },
  {
    "sku": "MA-007",
    "name": "Clémentine — Caisse 16 kg",
    "slug": "clementine-caisse-16-kg",
    "pack": "Caisse 16 kg",
    "price": 11000,
    "category": "Fresh Fruits",
    "qty": 16,
    "unit": "kg",
    "photo": "https://www.agronostrumsl.com/images/variedades/mandarinas/ENCAJADO-IFCO-6413.jpg",
    "source": "https://www.agronostrumsl.com/es/variedades/mandarinas/item/43-encajado-ifco-6413.html"
  },
  {
    "sku": "MA-008",
    "name": "Mandarine — Carton 11 kg",
    "slug": "mandarine-carton-11-kg",
    "pack": "Carton 11 kg",
    "price": 12000,
    "category": "Fresh Fruits",
    "qty": 11,
    "unit": "kg",
    "photo": "https://jeufjeulfarm.sn/images/fruits/caisse-mandarine.png",
    "source": "https://jeufjeulfarm.sn/pricing"
  },
  {
    "sku": "MA-009",
    "name": "Orange — Carton 15 kg",
    "slug": "orange-carton-15-kg",
    "pack": "Carton 15 kg",
    "price": 12000,
    "category": "Fresh Fruits",
    "qty": 15,
    "unit": "kg",
    "photo": "https://jeufjeulfarm.sn/images/fruits/caisse-orange.png",
    "source": "https://jeufjeulfarm.sn/pricing"
  },
  {
    "sku": "MA-010",
    "name": "Pomme — Carton 19 kg",
    "slug": "pomme-carton-19-kg",
    "pack": "Carton 19 kg",
    "price": 23000,
    "category": "Fresh Fruits",
    "qty": 19,
    "unit": "kg",
    "photo": "https://jeufjeulfarm.sn/images/fruits/caisse-pomme.png",
    "source": "https://jeufjeulfarm.sn/pricing"
  },
  {
    "sku": "MA-011",
    "name": "Raisin rouge/vert sans pépins — Carton 11 boîtes",
    "slug": "raisin-rouge-vert-sans-pepins-carton-11-boites",
    "pack": "Carton 11 boîtes",
    "price": 13000,
    "category": "Fresh Fruits",
    "qty": 11,
    "unit": "boites",
    "photo": "https://darousalam-business.com/public/uploads/produits/PHOTO-2026-05-22-17-34-28-6a1077840ed29.webp",
    "source": "https://darousalam-business.com/?p=5&page=catalogue"
  },
  {
    "sku": "MA-012",
    "name": "Raisin rouge — Carton 16 kg",
    "slug": "raisin-rouge-carton-16-kg",
    "pack": "Carton 16 kg",
    "price": 24000,
    "category": "Fresh Fruits",
    "qty": 16,
    "unit": "kg",
    "photo": "https://darousalam-business.com/public/uploads/produits/PHOTO-2026-05-22-16-51-28-6a106d7021a20.jpg",
    "source": "https://darousalam-business.com/?p=4&page=catalogue"
  },
  {
    "sku": "MA-013",
    "name": "Kiwi — Carton 6 kg",
    "slug": "kiwi-carton-6-kg",
    "pack": "Carton 6 kg",
    "price": 15000,
    "category": "Fresh Fruits",
    "qty": 6,
    "unit": "kg",
    "photo": "https://jeufjeulfarm.sn/images/fruits/caisse-kiwi.png",
    "source": "https://jeufjeulfarm.sn/pricing"
  },
  {
    "sku": "MA-014",
    "name": "Grenade — Caisse 20 kg",
    "slug": "grenade-caisse-20-kg",
    "pack": "Caisse 20 kg",
    "price": 22000,
    "category": "Fresh Fruits",
    "qty": 20,
    "unit": "kg",
    "photo": "https://www.freshanatolia.com/storage/product_gallery/pomegranate/product_gallery/zAJpA4R2KSrndau1vs5w.png",
    "source": "https://www.freshanatolia.com/en/blog/130-why-pomegranate-eren-company-leads-fresh-pomegranate-eksporter/"
  },
  {
    "sku": "MA-015",
    "name": "Prune — Carton 10 kg",
    "slug": "prune-carton-10-kg",
    "pack": "Carton 10 kg",
    "price": 20000,
    "category": "Fresh Fruits",
    "qty": 10,
    "unit": "kg",
    "photo": "https://jeufjeulfarm.sn/images/fruits/caisse-prune.png",
    "source": "https://jeufjeulfarm.sn/pricing"
  },
  {
    "sku": "MA-016",
    "name": "Poivron jaune/rouge — Caisse 5 kg",
    "slug": "poivron-jaune-rouge-caisse-5-kg",
    "pack": "Caisse 5 kg",
    "price": 11000,
    "category": "Vegetables",
    "qty": 5,
    "unit": "kg",
    "photo": "https://baykat.sn/wp-content/uploads/2025/10/WhatsApp-Image-2025-07-15-a-12.24.36_5fc7a0bb.jpg",
    "source": "https://baykat.sn/annonce/poivrons-jaunes-rouges-disponibles-a-13-000f-cageot-de-30kg/"
  },
  {
    "sku": "MA-017",
    "name": "Carotte — Sac 25 kg",
    "slug": "carotte-sac-25-kg",
    "pack": "Sac 25 kg",
    "price": 12000,
    "category": "Vegetables",
    "qty": 25,
    "unit": "kg",
    "photo": "https://baykat.sn/wp-content/uploads/2026/09/WhatsApp-Image-2026-09-10-at-10.19.27.jpeg",
    "source": "https://baykat.sn/annonce/des-carottes-disponibles-a-10-000f-sac-de-25kg/"
  },
  {
    "sku": "MA-018",
    "name": "Gingembre — Carton 10 kg",
    "slug": "gingembre-carton-10-kg",
    "pack": "Carton 10 kg",
    "price": 13000,
    "category": "Vegetables",
    "qty": 10,
    "unit": "kg",
    "photo": "https://www.onedayonefruit.nl/web/image/288-37f7b26c/020.jpg",
    "source": "https://www.onedayonefruit.nl/ginger"
  },
  {
    "sku": "MA-019",
    "name": "Tamarin — Carton 10 kg",
    "slug": "tamarin-carton-10-kg",
    "pack": "Carton 10 kg",
    "price": 13000,
    "category": "Fresh Fruits",
    "qty": 10,
    "unit": "kg",
    "photo": "https://tropicalfruitbox.com/cdn/shop/products/Tamarind3lbs2.jpg?v=1762458707",
    "source": "https://tropicalfruitbox.com/products/sweet-tamarind-box"
  },
  {
    "sku": "MA-020",
    "name": "Mil — Sac 50 kg",
    "slug": "mil-sac-50-kg",
    "pack": "Sac 50 kg",
    "price": 17000,
    "category": "Grocery",
    "qty": 50,
    "unit": "kg",
    "photo": "https://baykat.sn/wp-content/uploads/2025/05/WhatsApp-Image-2025-05-16-a-16.31.10_39811ce9.jpg",
    "source": "https://baykat.sn/annonce/du-mil-disponible-en-grande-quantite-a-275f-kg/"
  },
  {
    "sku": "MA-021",
    "name": "Miel — Bouteille 1 L",
    "slug": "miel-bouteille-1-l",
    "pack": "Bouteille 1 L",
    "price": 4000,
    "category": "Grocery",
    "qty": 1,
    "unit": "L",
    "photo": "https://www.paysanducayor.com/web/image/product.template/401/image_1024?unique=ad77031",
    "source": "https://www.paysanducayor.com/shop/miel-sauvage-de-casamance-401"
  },
  {
    "sku": "MA-022",
    "name": "Miel — Bouteille 5 L",
    "slug": "miel-bouteille-5-l",
    "pack": "Bouteille 5 L",
    "price": 20000,
    "category": "Grocery",
    "qty": 5,
    "unit": "L",
    "photo": "https://www.sawki.net/images/produits/miel....jpg",
    "source": "https://www.sawki.net/miel-naturel-de-gourma-bidon-de-5l-PR0000000227.html"
  },
  {
    "sku": "MA-023",
    "name": "Huile d’olive — Bouteille 1 L",
    "slug": "huile-d-olive-bouteille-1-l",
    "pack": "Bouteille 1 L",
    "price": 6000,
    "category": "Grocery",
    "qty": 1,
    "unit": "L",
    "photo": "https://midi.sn/wp-content/uploads/2026/11/huile-olive-vierge-terra-delyssa-1l-21553.jpg.webp",
    "source": "https://midi.sn/product/huile-olive-vierge-terra-delyssa-1l-auc-0317/"
  },
  {
    "sku": "MA-024",
    "name": "Huile d’olive — Bouteille 5 L",
    "slug": "huile-d-olive-bouteille-5-l",
    "pack": "Bouteille 5 L",
    "price": 25000,
    "category": "Grocery",
    "qty": 5,
    "unit": "L",
    "photo": "https://www.cuisineaddict.com/43688-home_default/huile-d-olive-vierge-extra-bidon-5l-huilerie-gid.jpg",
    "source": "https://www.cuisineaddict.com/achat-huile-d-olive-vierge-extra-bidon-5l-huilerie-gid-33030.htm"
  },
  {
    "sku": "MA-025",
    "name": "Touloucouna — Bouteille 1 L",
    "slug": "touloucouna-bouteille-1-l",
    "pack": "Bouteille 1 L",
    "price": 6000,
    "category": "Grocery",
    "qty": 1,
    "unit": "L",
    "photo": "https://i0.wp.com/baobab-des-saveurs.com/wp-content/uploads/2024/04/Touloucouna-huile.png?fit=2048%2C2048&ssl=1",
    "source": "https://baobab-des-saveurs.com/produits-ingredients-naturels/huiles/huile-de-touloucouna/"
  },
  {
    "sku": "MA-026",
    "name": "Touloucouna — Bouteille 5 L",
    "slug": "touloucouna-bouteille-5-l",
    "pack": "Bouteille 5 L",
    "price": 25000,
    "category": "Grocery",
    "qty": 5,
    "unit": "L"
  }
];

export const massassiPreviewProducts: Product[] = rows.map((row) => ({
  id: row.sku.toLowerCase(),
  sku: row.sku,
  slug: row.slug,
  name: row.name,
  vendor: 'MASSASSI-AGRO',
  brand: '',
  currency: 'XOF',
  category: row.category,
  description: row.pack + '. Bulletin indicatif du 7 au 13 décembre 2026 : ' +
    new Intl.NumberFormat('fr-FR').format(row.price) +
    ' FCFA. Tarif de vente et disponibilité à confirmer.' +
    (row.source ? ' Visuel de référence : ' + new URL(row.source).hostname + ' (conditionnement illustratif, à vérifier).' : ' Photographie à venir.') +
    (row.sku.startsWith('MA-02') && ['MA-025', 'MA-026'].includes(row.sku) ? ' Nature et catégorie du touloucouna à confirmer.' : ''),
  price: 0,
  compareAtPrice: null,
  availability: 'out-of-stock',
  images: process.env.NODE_ENV === 'development' && row.photo ? [{
    id: row.sku + '-image',
    src: row.photo,
    alt: row.name + ' — visuel de référence',
  }] : [],
  variants: [],
  colors: [],
  sizes: [],
  tags: [row.name, row.pack, row.sku],
  badge: null,
  features: [],
  rating: 0,
  reviewCount: 0,
  reviews: [],
  relatedProducts: [],
  pairsWellWith: [],
  createdAt: '2026-12-11T00:00:00Z',
  countdownEnd: null,
  catalogue: {
    categorySlug: row.category === 'Vegetables' ? 'legumes' : row.category === 'Fresh Fruits' ? 'fruits' : 'epicerie',
    packagings: [{
      id: row.sku.toLowerCase() + '-pack',
      code: row.sku,
      label: row.pack,
      unit: row.unit,
      quantity: row.qty,
      availability: 'indisponible',
      amountXof: null,
      validFrom: null,
      validUntil: null,
    }],
  },
}));
