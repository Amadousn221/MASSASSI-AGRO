import { Guide } from '../Guide';
export const metadata = {
  title: 'Mentions légales',
  description:
    'MASSASSI-AGRO est le nom utilisé pour présenter le projet de distribution agricole à Dakar, au Sénégal.',
};
export default function Page() {
  return (
    <Guide
      label="Informations légales"
      title="Mentions légales"
      lead="MASSASSI-AGRO est le nom utilisé pour présenter le projet de distribution agricole à Dakar, au Sénégal."
      rows={[
        [
          'Éditeur',
          'L’identité juridique, la forme sociale, le siège, les références d’immatriculation et le contact officiel doivent être confirmés.',
        ],
        [
          'Publication et hébergement',
          'La direction de la publication et les coordonnées de l’hébergeur restent à renseigner.',
        ],
        [
          'Contenus et illustrations',
          'Les droits sur les textes, la marque, les photographies et les illustrations doivent être vérifiés avant diffusion.',
        ],
      ]}
      legal
    />
  );
}
