import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

type HeroBreadcrumbProps = {
  current: string;
  parent?: { label: string; href: string };
};

export function HeroBreadcrumb({ current, parent }: HeroBreadcrumbProps) {
  return (
    <nav aria-label="Fil d’Ariane" className="massassi-hero-breadcrumb">
      <Link href="/">Accueil</Link>
      <ChevronRight size={12} aria-hidden="true" />
      {parent && <><Link href={parent.href}>{parent.label}</Link><ChevronRight size={12} aria-hidden="true" /></>}
      <span aria-current="page">{current}</span>
      <style>{`
        .massassi-hero-breadcrumb{display:flex;align-items:center;flex-wrap:wrap;gap:8px;color:rgba(255,255,255,.76);font-size:12px;line-height:1.5;letter-spacing:.01em;margin-bottom:16px}
        .massassi-hero-breadcrumb a{color:rgba(255,255,255,.9);text-decoration:none;transition:color .15s ease}
        .massassi-hero-breadcrumb a:hover{color:#fff;text-decoration:underline;text-underline-offset:3px}
        .massassi-hero-breadcrumb a:focus-visible{outline:2px solid #fff;outline-offset:3px}
        .massassi-hero-breadcrumb span[aria-current=page]{color:#fff;font-weight:550}
      `}</style>
    </nav>
  );
}
