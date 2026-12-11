import { Guide } from '../Guide';
export const metadata = {
  title: 'Actualités',
  description:
    'Le catalogue de démonstration permet de découvrir les références et de préparer un brouillon. Les commandes publiques restent fermées.',
};
export default function Page() {
  return (
    <Guide
      variant="journal"
      label="Vie du projet"
      title="Actualités"
      lead="Le catalogue de démonstration permet de découvrir les références et de préparer un brouillon. Les commandes publiques restent fermées."
      rows={[
        [
          'Annonces du pilote',
          'Aucune annonce datée n’est publiée pour le moment. Les conditions de commande et les modalités d’accès seront communiqués après validation.',
        ],
        [
          'En attendant l’ouverture',
          'Vous pouvez déjà comparer les formats indiqués sur les fiches et noter les quantités dont vous avez besoin pour votre prochain réassort.',
        ],
      ]}
      action={['Voir le catalogue', '/grocery/shop']}
    />
  );
}
