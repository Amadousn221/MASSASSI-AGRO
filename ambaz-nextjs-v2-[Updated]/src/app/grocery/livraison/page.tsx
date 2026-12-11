import { Guide } from '../Guide';
export const metadata = {
  title: 'Livraison et réception',
  description:
    'Le projet prévoit des tournées par secteur à Dakar. Les zones desservies, frais, jours et délais ne sont pas encore arrêtés.',
};
export default function Page() {
  return (
    <Guide
      label="Politique de livraison en préparation"
      title="Livraison et réception"
      lead="Le projet prévoit des tournées par secteur à Dakar. Les zones desservies, frais, jours et délais ne sont pas encore arrêtés."
      rows={[
        [
          'Avant la demande',
          'Précisez votre quartier, les possibilités d’accès et les créneaux de présence. Une date souhaitée ne vaut pas confirmation.',
        ],
        [
          'Regroupement par secteur',
          'Les demandes compatibles pourront partager une tournée. Les produits et quantités de chaque acheteur resteront identifiés séparément.',
        ],
        [
          'À la réception',
          'Comparez les références et quantités reçues au récapitulatif convenu. Notez toute différence ou anomalie. La procédure de signalement sera précisée avant ouverture.',
        ],
      ]}
      action={['Questions fréquentes', '/grocery/faq']}
    />
  );
}
