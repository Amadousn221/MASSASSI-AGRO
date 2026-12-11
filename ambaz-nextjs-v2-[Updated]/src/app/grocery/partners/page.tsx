import { Guide } from '../Guide';
export const metadata = {
  title: 'Fournisseurs et partenaires',
  description:
    'Vous produisez ou distribuez des produits agricoles ? Préparez une offre que les acheteurs pourront comparer à leurs besoins.',
};
export default function Page() {
  return (
    <Guide
      variant="supplier"
      label="Distribution agricole"
      title="Fournisseurs et partenaires"
      lead="Vous produisez ou distribuez des produits agricoles ? Préparez une offre que les acheteurs pourront comparer à leurs besoins."
      rows={[
        [
          'Décrire chaque lot',
          'Précisez le produit, sa provenance, sa variété, son calibre et son conditionnement. Distinguez les volumes disponibles des récoltes prévues.',
        ],
        [
          'Partager votre calendrier',
          'Notez les périodes de récolte, les quantités mobilisables et la fréquence à laquelle vous pouvez renouveler les lots.',
        ],
        [
          'Définir les modalités de retrait',
          'Indiquez le lieu de collecte et les contraintes de manutention. Les prix, le transport et les conditions de règlement restent à convenir.',
        ],
      ]}
      action={['Préparer mon offre', '/grocery/contact?profil=fournisseur']}
    />
  );
}
