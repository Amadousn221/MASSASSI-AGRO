import { Guide } from '../Guide';
export const metadata = {
  title: 'Politique de confidentialité',
  description:
    'Cette notice décrit les principales utilisations prévues des données pendant la phase de préparation.',
};
export default function Page() {
  return (
    <Guide
      label="Informations légales"
      title="Politique de confidentialité"
      lead="Cette notice décrit les principales utilisations prévues des données pendant la phase de préparation."
      rows={[
        [
          'Brouillons de contact',
          'La saisie reste dans la page. La copie place le texte dans le presse-papiers de votre appareil. Aucun formulaire de contact n’est envoyé.',
        ],
        [
          'Compte et demandes',
          'Dans les parcours autorisés, les données de connexion servent à identifier le compte. Les références et quantités servent à traiter les demandes. Les destinataires, bases de traitement et durées de conservation sont à valider.',
        ],
        [
          'Vos demandes relatives aux données',
          'L’identité du responsable, les modalités d’accès, de rectification et de suppression ainsi que le contact dédié restent à préciser.',
        ],
      ]}
      legal
    />
  );
}
