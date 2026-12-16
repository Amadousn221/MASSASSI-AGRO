import Link from 'next/link';

/* Pied de page institutionnel MASSASSI-AGRO : marque et présentation à gauche, trois colonnes de liens, mentions en bas.
   Aucune coordonnée ni réseau social n'est affiché tant que les informations réelles ne sont pas fournies. */

const columns = [
  {
    title: 'MASSASSI-AGRO',
    links: [
      { label: 'Qui sommes-nous ?', href: '/pages/about' },
      { label: 'Nos services', href: '/solutions' },
      { label: 'Nos produits', href: '/shop' },
      { label: 'Actualités', href: '/blog' },
      { label: 'Questions fréquentes', href: '/pages/faq' },
    ],
  },
  {
    title: 'Liens rapides',
    links: [
      { label: 'Solutions pour les fournisseurs', href: '/solutions/fournisseurs' },
      { label: 'Conditions d’utilisation', href: '/pages/terms-of-service' },
      { label: 'Politique de confidentialité', href: '/pages/privacy-policy' },
      { label: 'Politique de remboursement', href: '/pages/refund-policy' },
    ],
  },
  {
    title: 'Contactez-nous',
    links: [
      { label: 'Préparer ma demande', href: '/pages/contact' },
      { label: 'Nous contacter', href: '/pages/contact' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mf">
      <div className="container-main mf-top">
        <div className="mf-brand">
          <p className="mf-logo">
            MASSASSI<span>-AGRO</span>
          </p>
          <p className="mf-desc">
            Distribution de produits agricoles en gros pour les professionnels du Sénégal. Disponibilités et conditions
            confirmées sur proposition ; livraison sur place, transport organisé et financé par le client.
          </p>
        </div>

        <nav className="mf-cols" aria-label="Pied de page">
          {columns.map((c) => (
            <div key={c.title} className="mf-col">
              <h2 className="mf-h">{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="container-main mf-bottom">
        <p>© 2026 MASSASSI-AGRO. Tous droits réservés.</p>
      </div>

      <style>{`
        .mf { background: #14341a; color: rgba(255, 255, 255, 0.78); }
        .mf-top { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 64px; padding-block: 56px 48px; }
        .mf-logo { margin: 0 0 16px; font-size: 24px; font-weight: 700; letter-spacing: 0.01em; color: #fff; line-height: 1.1; }
        .mf-logo span { color: #b9e0a5; }
        .mf-desc { margin: 0; max-width: 420px; font-size: 15px; line-height: 1.7; }
        .mf-cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px; }
        .mf-h { margin: 0 0 20px; padding-bottom: 12px; border-bottom: 1px solid #b9e0a5; font-size: 17px; font-weight: 600; color: #fff; line-height: 1.3; }
        .mf-col ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 12px; }
        .mf-col a { font-size: 15px; color: rgba(255, 255, 255, 0.78); text-decoration: none; transition: color 180ms ease; }
        .mf-col a:hover { color: #b9e0a5; }
        .mf-col a:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
        .mf-bottom { border-top: 1px solid rgba(255, 255, 255, 0.14); padding-block: 20px; }
        .mf-bottom p { margin: 0; font-size: 14px; }
        @media (max-width: 1023px) {
          .mf-top { grid-template-columns: 1fr; gap: 36px; padding-block: 44px 36px; }
        }
        @media (max-width: 639px) {
          .mf-cols { grid-template-columns: 1fr; gap: 28px; }
        }
      `}</style>
    </footer>
  );
}
