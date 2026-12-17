import Link from 'next/link';
import { Mail, Phone } from 'lucide-react';
import { siteContact as c } from '@/data/siteContact';
import { LanguageSwitcher } from './LanguageSwitcher';

type IconProps = { size?: number; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' };
const svg = (d: React.ReactNode) => function Icon({ size = 20, strokeWidth = 1.5, ...r }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...r}>{d}</svg>;
};
const Facebook = svg(<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />);
const Instagram = svg(<><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.5" /></>);
const Linkedin = svg(<><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>);
const Twitter = svg(<path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />);

const socials = [
  { label: 'Facebook', href: c.facebook, Icon: Facebook },
  { label: 'Instagram', href: c.instagram, Icon: Instagram },
  { label: 'X (Twitter)', href: c.twitter, Icon: Twitter },
  { label: 'LinkedIn', href: c.linkedin, Icon: Linkedin },
];

export function TopBar({ locale = 'fr' }: { locale?: 'fr' | 'en' }) {
  return (
    <div className="mtb">
      <div className="container-main mtb-in">
        <div className="mtb-social">
          {socials.map(({ label, href, Icon }) => href ? (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
              <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
            </a>
          ) : (
            <span key={label} title={label} aria-label={label}>
              <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
            </span>
          ))}
        </div>
        <div className="mtb-mid">
          {c.email && (
            <a href={`mailto:${c.email}`}><Mail size={20} strokeWidth={1.5} aria-hidden="true" />{c.email}</a>
          )}
          {c.phone && (
            <a href={`tel:${c.phoneHref || c.phone.replace(/[^+\d]/g, '')}`}><Phone size={20} strokeWidth={1.5} aria-hidden="true" />{c.phone}</a>
          )}
        </div>
        <div className="mtb-right">
          <LanguageSwitcher />
          <Link href={locale === 'en' ? '/en/contact' : '/pages/contact'} className="mtb-contact">{locale === 'en' ? 'Contact us' : 'Nous contacter'}</Link>
        </div>
      </div>
      <style>{`
        .mtb { background: #1b4d28; color: #fff; font-size: 15px; }
        .mtb-in { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; min-height: 48px; gap: 16px; }
        .mtb a { color: #fff; text-decoration: none; display: inline-flex; align-items: center; gap: 10px; transition: opacity 150ms ease; }
        .mtb a:hover { opacity: 0.8; }
        .mtb a:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
        .mtb-social { display: flex; gap: 20px; }
        .mtb-social span { display: inline-flex; align-items: center; }
        .mtb-mid { display: flex; gap: 28px; justify-content: center; }
        .mtb-right { display: flex; align-items: center; justify-self: end; gap: 20px; white-space: nowrap; }
        .mtb-contact { font-weight: 500; }
        @media (max-width: 1199px) {
          .mtb-in { grid-template-columns: 1fr auto; }
          .mtb-social, .mtb-contact { display: none !important; }
          .mtb-mid { justify-content: flex-start; }
        }
        @media (max-width: 767px) {
          .mtb { font-size: 14px; }
          .mtb-in { grid-template-columns: 1fr; min-height: 44px; gap: 4px; padding-block: 8px; }
          .mtb-social { display: none; }
          .mtb-mid { justify-content: center; gap: 4px 16px; flex-wrap: wrap; }
          .mtb-mid a svg { display: none; }
          .mtb-right { display: none; }
        }
      `}</style>
    </div>
  );
}
