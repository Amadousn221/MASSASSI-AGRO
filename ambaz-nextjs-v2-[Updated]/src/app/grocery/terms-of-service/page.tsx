import { Guide } from '../Guide';
export const metadata = {
  title: 'Conditions générales d’utilisation',
  description:
    'Le site présente un service en préparation. L’accès aux fonctions de test dépend des autorisations du compte.',
};
export default function Page() {
  return (
    <Guide
      label="Informations légales"
      title="Conditions générales d’utilisation"
      lead="Le site présente un service en préparation. L’accès aux fonctions de test dépend des autorisations du compte."
      rows={[
        [
          'Consultation',
          'Les références de démonstration illustrent le fonctionnement du catalogue. Elles ne constituent ni une offre ferme ni une réservation de stock.',
        ],
        [
          'Accès professionnel',
          'Utilisez uniquement votre propre compte et gardez vos identifiants confidentiels. Les inscriptions publiques restent fermées.',
        ],
        [
          'Demandes et achats',
          'Un brouillon ne crée aucune commande. L’enlèvement et le transport sont organisés et payés par le client. Les règles de vente, de paiement, d’enlèvement et de réclamation doivent être validées avant l’ouverture commerciale.',
        ],
      ]}
      legal
    />
  );
}
