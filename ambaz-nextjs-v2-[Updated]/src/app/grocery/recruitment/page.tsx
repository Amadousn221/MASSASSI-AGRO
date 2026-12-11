import { Guide } from '../Guide';
export const metadata = {
  title: 'Recrutement',
  description: 'Aucune offre d’emploi n’est publiée actuellement.',
};
export default function Page() {
  return (
    <Guide
      label="L’équipe"
      title="Recrutement"
      lead="Aucune offre d’emploi n’est publiée actuellement."
      rows={[
        [
          'Les métiers du projet',
          'Nos activités couvrent la relation avec les fournisseurs, la préparation des commandes et la mise à disposition des marchandises.',
        ],
        [
          'Candidatures',
          'La collecte de candidatures est fermée. Les modalités de candidature accompagneront chaque offre publiée.',
        ],
      ]}
      action={['Découvrir notre activité', '/grocery/about']}
    />
  );
}
