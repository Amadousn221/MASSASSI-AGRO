import { Guide } from '../Guide';
export const metadata = {
  title: 'Organiser vos achats agricoles',
  description:
    'De la boutique au dépôt, partez de vos ventes et de votre capacité de stockage pour définir les volumes à demander.',
};
export default function Page() {
  return (
    <Guide
      variant="buyers"
      label="Solutions professionnelles"
      title="Organiser vos achats agricoles"
      lead="De la boutique au dépôt, partez de vos ventes et de votre capacité de stockage pour définir les volumes à demander."
      rows={[
        [
          'Grands acheteurs',
          'Distinguez les quantités par site et par date. Une demande consolidée permet de comparer les offres sur le volume total sans perdre le détail des destinations.',
          'volumes',
        ],
        [
          'Grossistes et distributeurs',
          'Relevez les sorties de stock, les formats de revente et les dates de réassort. Comparez les propositions à poids égal, coûts de transport à votre charge compris.',
          'gros',
        ],
        [
          'Commerçants et détaillants',
          'Indiquez ce que vous pouvez écouler avant le prochain réassort. Vous pouvez réunir plusieurs produits dans une même demande, selon les conditions de commande applicables.',
          'commerce',
        ],
      ]}
      action={['Préparer ma demande', '/grocery/contact']}
    />
  );
}
