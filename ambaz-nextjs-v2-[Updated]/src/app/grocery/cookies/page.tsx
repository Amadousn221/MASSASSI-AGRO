import { Guide } from '../Guide';
export const metadata = {
  title: 'Cookies et stockage local',
  description:
    'Certaines fonctions utilisent le navigateur pour conserver des informations techniques sur votre appareil.',
};
export default function Page() {
  return (
    <Guide
      label="Informations légales"
      title="Cookies et stockage local"
      lead="Certaines fonctions utilisent le navigateur pour conserver des informations techniques sur votre appareil."
      rows={[
        [
          'Session',
          'Les parcours de connexion peuvent utiliser des cookies pour maintenir la session. La liste des cookies et leur durée doivent être vérifiées avant ouverture.',
        ],
        [
          'Panier et application',
          'Le navigateur peut conserver le contenu du panier et des ressources nécessaires au chargement de l’application.',
        ],
        [
          'Gérer les données locales',
          'Vous pouvez supprimer les données du site dans les réglages du navigateur. Cette action peut fermer la session ou effacer des préférences locales.',
        ],
      ]}
      legal
    />
  );
}
