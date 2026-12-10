import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: "Nos partenaires", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <section style={{ background: '#f0f7f2', padding: 'clamp(36px, 6vw, 72px) 0' }}>
        <div className="container-main" style={{ textAlign: 'center' }}>
          <nav aria-label="Fil d’Ariane" style={{ display: 'flex', justifyContent: 'center', gap: '8px', fontSize: '14px', marginBottom: '16px' }}>
            <Link href="/home/grocery-shop" style={{ color: '#59695e', textDecoration: 'underline' }}>Accueil</Link>
            <span aria-hidden="true">/</span><span aria-current="page">Nos partenaires</span>
          </nav>
          <h1 style={{ fontSize: 'clamp(30px, 4vw, 46px)', fontWeight: 700, color: '#17392b', marginBottom: '14px' }}>Nos partenaires</h1>
          <p style={{ maxWidth: '680px', margin: '0 auto', color: '#536057', fontSize: '17px', lineHeight: 1.65 }}>Un projet de distribution agricole qui rapproche les fournisseurs et les commerçants.</p>
        </div>
      </section>
      <section className="container-main" style={{ paddingBlock: 'clamp(48px, 7vw, 90px)' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto', border: '1px solid #dfe8df', borderRadius: '14px', padding: 'clamp(24px, 5vw, 48px)' }}>
          <h2 style={{ color: '#17392b', fontSize: 'clamp(24px, 3vw, 34px)', fontWeight: 700, marginBottom: '16px' }}>Construire un réseau de partenaires</h2>
          <p style={{ color: '#536057', fontSize: '16px', lineHeight: 1.7, marginBottom: '24px' }}>MASSASSI-AGRO souhaite développer des collaborations avec les fournisseurs de produits agricoles et les professionnels de la distribution. Les partenariats seront présentés ici une fois confirmés.</p>
          <Link href="/grocery/about#fonctionnement" style={{ display: 'inline-flex', alignItems: 'center', minHeight: '48px', padding: '12px 22px', background: '#17392b', color: '#fff', borderRadius: '8px', fontSize: '15px', fontWeight: 600, textDecoration: 'none' }}>Découvrir notre fonctionnement</Link>
        </div>
      </section>
    </>
  );
}
