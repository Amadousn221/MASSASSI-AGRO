'use client';

import Link from 'next/link';
import { FileText, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { siteContact } from '@/data/siteContact';
import { LanguageSwitcher } from '@/components/layout/Header/LanguageSwitcher';

/* Pied de page MASSASSI-AGRO : identité, liens du site, produits et services, coordonnées, mentions légales.
   Les liens suivent la navigation publique du site ; les réseaux sociaux ne s'affichent que s'ils sont
   renseignés dans data/siteContact.ts. */

type FooterLink = { label: string; href: string };

const fr = {
  about: 'Fruits et légumes en gros pour les professionnels du Sénégal : grossistes, détaillants, restaurants et hôtels.',
  company: { title: 'MASSASSI-AGRO', links: [
    { label: 'Qui sommes-nous ?', href: '/pages/about-2' },
    { label: 'Nos engagements', href: '/engagements' },
    { label: 'Nos clients', href: '/nos-clients' },
    { label: 'Questions fréquentes', href: '/pages/faq' },
    { label: 'Carrières', href: '/pages/careers' },
  ] as FooterLink[] },
  offer: { title: 'Produits et services', links: [
    { label: 'Tous les produits', href: '/shop' },
    { label: 'Fruits', href: '/shop?category=Fruits' },
    { label: 'Légumes', href: '/shop?category=L%C3%A9gumes' },
    { label: 'Céréales', href: '/shop?category=C%C3%A9r%C3%A9ales' },
    { label: 'Miel et huiles', href: '/shop?category=Miel%20et%20huiles' },
    { label: 'Nos services', href: '/solutions' },
    { label: 'Devenir client', href: '/devenir-client' },
    { label: 'Commandes et livraisons', href: '/commandes-livraisons' },
    { label: 'Solutions pour les fournisseurs', href: '/solutions/fournisseurs' },
  ] as FooterLink[] },
  contactTitle: 'Coordonnées',
  contactLink: { label: 'Nous contacter', href: '/pages/contact' },
  quoteLink: { label: 'Demander un devis', href: '/commande' },
  legal: [
    { label: 'Mentions légales', href: '/pages/legal-notice' },
    { label: 'Conditions d’utilisation', href: '/pages/terms-of-service' },
    { label: 'Politique de confidentialité', href: '/pages/privacy-policy' },
    { label: 'Politique de remboursement', href: '/pages/refund-policy' },
  ] as FooterLink[],
  rights: 'Tous droits réservés.',
  legalLabel: 'Informations légales',
};

const en = {
  about: 'Wholesale fruit and vegetables for professionals in Senegal. Choose your products and place an order online; we check availability before confirming it.',
  company: { title: 'MASSASSI-AGRO', links: [
    { label: 'About us', href: '/en/about' },
    { label: 'FAQ', href: '/en/faq' },
  ] as FooterLink[] },
  offer: { title: 'Products and services', links: [
    { label: 'Products', href: '/en/products' },
    { label: 'Services', href: '/en/services' },
    { label: 'For suppliers', href: '/en/suppliers' },
  ] as FooterLink[] },
  contactTitle: 'Contact',
  contactLink: { label: 'Get in touch', href: '/en/contact' },
  quoteLink: { label: 'Place an order', href: '/en/order' },
  legal: [
    { label: 'Legal notice', href: '/en/legal' },
    { label: 'Terms of use', href: '/en/terms' },
    { label: 'Privacy policy', href: '/en/privacy' },
    { label: 'Claims and refunds', href: '/en/refunds' },
  ] as FooterLink[],
  rights: 'All rights reserved.',
  legalLabel: 'Legal information',
};

const socials = [
  ['Facebook', siteContact.facebook],
  ['Instagram', siteContact.instagram],
  ['LinkedIn', siteContact.linkedin],
  ['X', siteContact.twitter],
].filter(([, url]) => url) as [string, string][];

export function Footer() {
  const english = (usePathname() ?? '').startsWith('/en');
  const t = english ? en : fr;
  return (
    <footer className="mf">
      <div className="container-main mf-top">
        <div className="mf-brand">
          <p className="mf-desc">{t.about}</p>
        </div>

        <nav className="mf-cols" aria-label={english ? 'Footer' : 'Pied de page'}>
          {[t.company, t.offer].map((c) => (
            <div key={c.title} className="mf-col">
              <h2 className="mf-h">{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div className="mf-col">
            <h2 className="mf-h">{t.contactTitle}</h2>
            <ul className="mf-contact">
              <li><Mail size={16} strokeWidth={1.6} aria-hidden="true" /><a href={`mailto:${siteContact.email}`}>{siteContact.email}</a></li>
              <li><Phone size={16} strokeWidth={1.6} aria-hidden="true" /><a href={`tel:${siteContact.phoneHref}`}>{siteContact.phone}</a></li>
              <li><Phone size={16} strokeWidth={1.6} aria-hidden="true" /><a href={`tel:${siteContact.phoneAltHref}`}>{siteContact.phoneAlt}</a></li>
              <li><MapPin size={16} strokeWidth={1.6} aria-hidden="true" /><span className="mf-address">{siteContact.address}</span></li>
              <li><MessageSquare size={16} strokeWidth={1.6} aria-hidden="true" /><Link href={t.contactLink.href}>{t.contactLink.label}</Link></li>
              <li><FileText size={16} strokeWidth={1.6} aria-hidden="true" /><Link href={t.quoteLink.href}>{t.quoteLink.label}</Link></li>
            </ul>
            {socials.length > 0 && (
              <ul className="mf-social" aria-label={english ? 'Social networks' : 'Réseaux sociaux'}>
                {socials.map(([name, url]) => (
                  <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>
                ))}
              </ul>
            )}
          </div>
        </nav>
      </div>

      <div className="mf-bottom-wrap">
        <div className="container-main mf-bottom">
          <p>© 2026 MASSASSI-AGRO. {t.rights}</p>
          <nav aria-label={t.legalLabel}>
            <ul className="mf-legal">
              {t.legal.map((l) => (
                <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>
          <LanguageSwitcher />
        </div>
      </div>

      <style>{`
        .mf { background: #14341a; color: rgba(255, 255, 255, 0.78); }
        .mf-top { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 2.8fr); gap: 48px; padding-block: 48px 40px; }
        .mf-desc { margin: 0; padding-top: 2px; max-width: 300px; font-size: 14px; line-height: 1.7; }
        .mf-cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.4fr); gap: 32px; }
        .mf-h { margin: 0 0 16px; padding-bottom: 12px; border-bottom: 1px solid rgba(255, 255, 255, 0.16); font-size: 14px; font-weight: 600; color: #fff; line-height: 1.3; }
        .mf-col ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 9px; }
        .mf-col a, .mf-address { font-size: 14px; line-height: 1.5; color: rgba(255, 255, 255, 0.78); text-decoration: none; transition: color 160ms ease; overflow-wrap: anywhere; }
        .mf-col a:hover { color: #b9e0a5; }
        .mf-col a:focus-visible, .mf-legal a:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
        .mf-contact a { overflow-wrap: normal; }
        .mf-contact li { display: flex; align-items: flex-start; gap: 10px; }
        .mf-contact svg { flex: 0 0 16px; margin-top: 3px; color: #b9e0a5; }
        .mf-more { color: #fff !important; font-weight: 600; border-bottom: 1px solid rgba(255, 255, 255, 0.4); padding-bottom: 1px; }
        .mf-social { flex-direction: row !important; flex-wrap: wrap; gap: 14px !important; margin-top: 16px !important; }
        .mf-bottom-wrap { border-top: 1px solid rgba(255, 255, 255, 0.14); }
        .mf-bottom { display: flex; align-items: center; justify-content: space-between; gap: 12px 28px; flex-wrap: wrap; padding-block: 16px; }
        .mf-bottom p { margin: 0; font-size: 13px; }
        .mf-legal { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px 22px; }
        .mf-legal a { font-size: 13px; color: rgba(255, 255, 255, 0.78); text-decoration: none; transition: color 160ms ease; }
        .mf-legal a:hover { color: #b9e0a5; }
        .mf .mtb-language summary { border: 1px solid rgba(255,255,255,.35); border-radius: 40px; padding: 6px 12px; font-size: 13px; }
        @media (max-width: 1023px) {
          .mf-top { grid-template-columns: 1fr; gap: 32px; padding-block: 40px 32px; }
          .mf-cols { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 639px) {
          .mf-cols { grid-template-columns: 1fr; gap: 28px; }
          .mf-bottom { align-items: flex-start; flex-direction: column; }
        }
      `}</style>
    </footer>
  );
}
