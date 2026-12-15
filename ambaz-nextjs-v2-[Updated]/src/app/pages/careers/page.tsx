import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: { absolute: 'Carrières | MASSASSI-AGRO' },
  description: 'Rejoindre MASSASSI-AGRO, fournisseur de fruits et légumes en gros au Sénégal.',
};

export default function CareersPage() {
  return (
    <section className="m-section m-white">
      <div className="container-main" style={{ maxWidth: 760 }}>
        <p className="m-eyebrow">Carrières</p>
        <h1 className="m-h2" style={{ margin: '12px 0 16px' }}>Rejoindre MASSASSI-AGRO</h1>
        <p className="m-lead">
          Les offres seront publiées sur cette page. En attendant, vous pouvez nous écrire pour une candidature
          spontanée en précisant votre profil et le poste qui vous intéresse.
        </p>
        <p style={{ marginTop: 24 }}>
          <Link href="/pages/contact" className="m-btn m-btn-auto">Nous écrire</Link>
        </p>
      </div>
    </section>
  );
}
