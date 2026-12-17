import type { CatalogProduct } from '@/lib/massassi/format';

const names: Record<string, string> = {
  oignons: 'Onions', 'pomme-de-terre': 'Potatoes', clementine: 'Clementines',
  mandarine: 'Mandarins', orange: 'Oranges', pomme: 'Apples',
  'raisin-rouge-vert-sans-pepins': 'Seedless red and green grapes',
  'raisin-rouge': 'Red grapes', kiwi: 'Kiwis', grenade: 'Pomegranates',
  prune: 'Plums', 'poivron-jaune-rouge': 'Yellow and red peppers',
  carotte: 'Carrots', gingembre: 'Ginger', tamarin: 'Tamarind',
  mil: 'Millet', miel: 'Honey', 'huile-d-olive': 'Olive oil',
  touloucouna: 'Touloucouna oil',
};

const categories: Record<string, string> = {
  Fruits: 'Fruit', 'Légumes': 'Vegetables', 'Céréales': 'Cereals',
  'Miel et huiles': 'Honey and oils',
};

export const englishName = (product: CatalogProduct) => names[product.slug] ?? product.name;
export const englishCartName = (productId: string, fallback: string) => names[productId.replace(/^agro-/, '')] ?? fallback;
export const englishCategory = (category: string) => categories[category] ?? category;
export const englishPack = (pack: string) => pack
  .replace(/sacs?/gi, 'bags')
  .replace(/cartons?/gi, 'boxes')
  .replace(/caisses?/gi, 'crates')
  .replace(/bouteilles?/gi, 'bottles')
  .replace(/de /gi, 'of ')
  .replace(/d’/gi, 'of ')
  .replace(/d'/gi, 'of ')
  .replace(/2ème choix/gi, 'second grade');
