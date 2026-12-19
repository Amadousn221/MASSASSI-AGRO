'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const frToEn: Record<string, string> = {
  '/': '/en', '/shop': '/en/products', '/commande': '/en/order', '/favoris': '/en/favorites', '/pages/about': '/en/about', '/pages/about-2': '/en/about',
  '/solutions': '/en/services', '/solutions/fournisseurs': '/en/suppliers',
  '/blog': '/en/news', '/pages/faq': '/en/faq', '/pages/contact': '/en/contact',
  '/pages/legal-notice': '/en/legal', '/pages/terms-of-service': '/en/terms',
  '/pages/privacy-policy': '/en/privacy', '/pages/refund-policy': '/en/refunds',
};
const enToFr = Object.fromEntries(Object.entries(frToEn).map(([fr, en]) => [en, fr]));

function languagePaths(pathname: string) {
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const fr = pathname.startsWith('/en/products/') ? `/products/${pathname.slice('/en/products/'.length)}` : enToFr[pathname] ?? '/';
    return { fr, en: pathname, active: 'en' as const };
  }
  const en = pathname.startsWith('/products/') ? `/en/products/${pathname.slice('/products/'.length)}` : frToEn[pathname] ?? '/en';
  return { fr: pathname, en, active: 'fr' as const };
}

function Flag({ language }: { language: 'fr' | 'en' }) {
  return language === 'fr' ? (
    <svg viewBox="0 0 24 16" width="24" height="16" role="img" aria-label="France"><rect width="24" height="16" fill="#fff" /><rect width="8" height="16" fill="#002395" /><rect x="16" width="8" height="16" fill="#ed2939" /></svg>
  ) : (
    <svg viewBox="0 0 24 16" width="24" height="16" role="img" aria-label="United Kingdom"><rect width="24" height="16" fill="#012169" /><path d="M0 0 24 16M24 0 0 16" stroke="#fff" strokeWidth="4" /><path d="M0 0 24 16M24 0 0 16" stroke="#c8102e" strokeWidth="1.7" /><path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth="5" /><path d="M12 0v16M0 8h24" stroke="#c8102e" strokeWidth="2.5" /></svg>
  );
}

export function LanguageSwitcher({ onSelect }: { onSelect?: () => void } = {}) {
  const pathname = usePathname() ?? '/';
  const { fr, en, active } = languagePaths(pathname);
  return (
    <details className="mtb-language">
      <summary aria-label={active === 'fr' ? 'Choisir la langue' : 'Choose language'}><Flag language={active} /> <span>{active === 'fr' ? 'Français' : 'English'}</span><span aria-hidden="true">⌄</span></summary>
      <div className="mtb-language-menu">
        <Link href={fr} lang="fr" onClick={onSelect} aria-current={active === 'fr' ? 'page' : undefined}><Flag language="fr" /> Français</Link>
        <Link href={en} lang="en" onClick={onSelect} aria-current={active === 'en' ? 'page' : undefined}><Flag language="en" /> English</Link>
      </div>
      <style>{`
        .mtb-language { position: relative; }
        .mtb-language summary { display: inline-flex; align-items: center; gap: 8px; list-style: none; cursor: pointer; white-space: nowrap; }
        .mtb-language summary::-webkit-details-marker { display: none; }
        .mtb-language svg { flex: none; border-radius: 2px; }
        .mtb-language-menu { position: absolute; z-index: 350; top: calc(100% + 12px); right: 0; min-width: 154px; padding: 6px; border: 1px solid #d8e1d5; border-radius: 6px; background: #fff; box-shadow: 0 12px 30px rgba(0,0,0,.15); }
        .mtb-language-menu a { display: flex; gap: 10px; padding: 8px; border-radius: 4px; color: #153b1e !important; font-size: 14px; text-decoration: none; }
        .mtb-language-menu a:hover, .mtb-language-menu a[aria-current] { background: #edf5ea; opacity: 1; }
        @media (max-width: 767px) { .mtb-language-menu { left: 0; right: auto; } }
      `}</style>
    </details>
  );
}
