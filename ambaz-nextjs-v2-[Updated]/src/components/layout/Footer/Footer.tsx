'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { siteContact } from '@/data/siteContact';
import { LanguageSwitcher } from '@/components/layout/Header/LanguageSwitcher';

/* Pied de page MASSASSI-AGRO : marque, liens, coordonnées et langue. */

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
      { label: 'Mentions légales', href: '/pages/legal-notice' },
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

const englishColumns = [
  { title: 'MASSASSI-AGRO', links: [
    { label: 'About us', href: '/en/about' }, { label: 'Services', href: '/en/services' },
    { label: 'Products', href: '/en/products' }, { label: 'News', href: '/en/news' },
    { label: 'FAQ', href: '/en/faq' },
  ] },
  { title: 'Useful links', links: [
    { label: 'For suppliers', href: '/en/suppliers' }, { label: 'Legal notice', href: '/en/legal' },
    { label: 'Terms of use', href: '/en/terms' }, { label: 'Privacy policy', href: '/en/privacy' },
    { label: 'Claims and refunds', href: '/en/refunds' },
  ] },
  { title: 'Contact', links: [
    { label: 'Place an order', href: '/en/order' }, { label: 'Get in touch', href: '/en/contact' },
  ] },
];

export function Footer() {
  const english = (usePathname() ?? '').startsWith('/en');
  return (
    <footer className="mf">
      <div className="container-main mf-top">
        <div className="mf-brand">
          <Link href={english ? '/en' : '/'} className="mf-logo" aria-label={english ? 'MASSASSI-AGRO, home' : 'MASSASSI-AGRO, accueil'}>
            <Image src="/massassi/editorial/massassi-logo.png" alt="MASSASSI-AGRO" width={120} height={84} />
          </Link>
          <p className="mf-desc">
            {english ? 'Wholesale fruit and vegetables for professionals in Senegal. Choose your products and place an order online; we check availability before confirming it.' : 'Fruits et légumes en gros pour les professionnels du Sénégal. Choisissez vos produits et passez commande sur le site ; nous vérifions les disponibilités avant de la valider.'}
          </p>
        </div>

        <nav className="mf-cols" aria-label="Pied de page">
          {(english ? englishColumns : columns).map((c) => (
            <div key={c.title} className="mf-col">
              <h2 className="mf-h">{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
              {c.title === (english ? 'Contact' : 'Contactez-nous') && <div className="mf-col-contact">
                <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a>
                <a href={`tel:${siteContact.phoneHref}`}>{siteContact.phone}</a>
                <a href={`tel:${siteContact.phoneAltHref}`}>{siteContact.phoneAlt}</a>
              </div>}
            </div>
          ))}
        </nav>
      </div>

      <div className="container-main mf-bottom">
        <LanguageSwitcher />
        <p>© 2026 MASSASSI-AGRO. {english ? 'All rights reserved.' : 'Tous droits réservés.'}</p>
      </div>

      <style>{`
        .mf { background: #14341a; color: rgba(255, 255, 255, 0.78); }
        .mf-top { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 34px; padding-block: 56px 48px; }
        .mf-logo { display: inline-flex; align-items: center; margin: 0 0 16px; }
        .mf-logo img { display: block; width: 120px; height: 84px; object-fit: contain; }
        .mf-desc { margin: 0; max-width: 420px; font-size: 15px; line-height: 1.7; }
        .mf-cols { display: contents; }
        .mf-h { margin: 0 0 20px; padding-bottom: 12px; border-bottom: 1px solid #b9e0a5; font-size: 17px; font-weight: 600; color: #fff; line-height: 1.3; }
        .mf-col ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 12px; }
        .mf-col a { font-size: 15px; color: rgba(255, 255, 255, 0.78); text-decoration: none; transition: color 180ms ease; }
        .mf-col a:hover { color: #b9e0a5; }
        .mf-col a:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
        .mf-col-contact { display: grid; gap: 10px; margin-top: 18px; }
        .mf-col-contact a { overflow-wrap: anywhere; }
        .mf-bottom { display: flex; align-items: center; justify-content: space-between; gap: 24px; border-top: 1px solid rgba(255, 255, 255, 0.14); padding-block: 20px; }
        .mf .mtb-language summary { border: 1px solid rgba(255,255,255,.45); border-radius: 40px; padding: 10px 14px; }
        .mf-bottom p { margin: 0; font-size: 14px; }
        @media (max-width: 1023px) {
          .mf-top { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 36px; padding-block: 44px 36px; }
        }
        @media (max-width: 639px) {
          .mf-top { grid-template-columns: 1fr; gap: 28px; }
          .mf-bottom { align-items: flex-start; flex-direction: column; }
        }
      `}</style>
    </footer>
  );
}
