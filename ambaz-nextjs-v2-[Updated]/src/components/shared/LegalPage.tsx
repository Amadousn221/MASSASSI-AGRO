import type { ReactNode } from 'react';
import Link from 'next/link';

export function LegalPage({ eyebrow, title, intro, children, numbered = false, backHref = '/', backLabel = '← Accueil' }: { eyebrow: string; title: string; intro: string; children: ReactNode; numbered?: boolean; backHref?: string; backLabel?: string }) {
  return (
    <div className="ml-legal">
      <div className="ml-legal-banner">
        <p className="ml-legal-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </div>
      <div className="container-main ml-legal-inner">
        <Link href={backHref} className="ml-legal-back">{backLabel}</Link>
        <p className="ml-legal-intro">{intro}</p>
        <div className={`ml-legal-body${numbered ? ' is-numbered' : ''}`}>{children}</div>
      </div>
      <style>{`
        .ml-legal { background: #fff; color: #141414; padding-bottom: clamp(64px, 8vw, 120px); }
        .ml-legal-banner { display: flex; min-height: clamp(180px, 20vw, 280px); align-items: center; justify-content: center; flex-direction: column; padding: 40px 24px; text-align: center; background: #f7f7f7; }
        .ml-legal-inner { max-width: 1740px; padding-top: clamp(36px, 5vw, 64px); }
        .ml-legal-back { display: inline-block; margin-bottom: 26px; color: #2f6b2f; text-decoration: none; font-size: 14px; font-weight: 600; }
        .ml-legal-back:hover { text-decoration: underline; }
        .ml-legal-eyebrow { margin: 0 0 12px; color: #2f6b2f; font-size: 14px; font-weight: 600; }
        .ml-legal h1 { margin: 0; font-family: Georgia, 'Times New Roman', serif; font-size: clamp(36px, 4vw, 52px); font-weight: 600; line-height: 1.15; }
        .ml-legal-intro { max-width: 76ch; margin: 0 0 36px; font-size: clamp(17px, 1.4vw, 20px); line-height: 1.65; }
        .ml-legal-body { counter-reset: legal-section; }
        .ml-legal-body section { margin: 0 0 34px; }
        .ml-legal-body.is-numbered section { counter-increment: legal-section; }
        .ml-legal-body h2 { margin: 0 0 14px; font-family: Georgia, 'Times New Roman', serif; font-size: clamp(20px, 1.6vw, 23px); font-weight: 700; line-height: 1.35; }
        .ml-legal-body.is-numbered h2::before { content: counter(legal-section) '. '; }
        .ml-legal-body p, .ml-legal-body li { font-size: clamp(16px, 1.2vw, 19px); line-height: 1.6; }
        .ml-legal-body p { margin: 0 0 14px; }
        .ml-legal-body p:last-child { margin-bottom: 0; }
        .ml-legal-body ul { margin: 0; padding-left: 24px; }
        .ml-legal-body li + li { margin-top: 7px; }
        .ml-legal-body a { color: #2f6b2f; text-underline-offset: 3px; }
        @media (max-width: 749px) { .ml-legal-body section { margin-bottom: 28px; } }
      `}</style>
    </div>
  );
}
