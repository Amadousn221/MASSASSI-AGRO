import Link from 'next/link';
import Image from 'next/image';

interface LogoProps {
  /** Override the logo's click-target. Default: "/". */
  href?: string;
  /** Override the logo image. Default: fashion theme logo. */
  src?: string | null;
  /** Alt text for the logo image. */
  alt?: string;
}

export function Logo({ href = '/', src = '/fashion/logo/logo1.webp', alt = 'Ambaz' }: LogoProps = {}) {
  return (
    <Link
      href={href}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        textDecoration: 'none',
      }}
    >
      {src ? (
        <Image src={src} alt={alt} width={130} height={36} priority style={{ objectFit: 'contain' }} />
      ) : (
        <span
          style={{
            fontSize: 'clamp(14px, 2vw, 22px)',
            fontWeight: 700,
            color: '#1B8057',
            whiteSpace: 'nowrap',
          }}
          className="field-logo"
        >
          <svg width="26" height="26" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
            <path d="M16 31C15 17 7 17 2 16c0 9 6 15 14 15ZM17 31C19 21 23 19 31 17c-1 8-6 13-14 14ZM16 21C14 13 7 11 1 10V3c10 0 15 6 15 18ZM18 20C18 8 23 2 31 1c0 10-6 11-13 19Z" />
          </svg>
          {alt}
        </span>
      )}
    </Link>
  );
}
