import Image from 'next/image';
import Link from 'next/link';
import { FieldIcon } from './FieldIcon';

export function SupplyHero() {
  const local = process.env.NODE_ENV === 'development';
  return (
    <section className={'massassi-hero-v2 field-hero' + (local ? ' local' : '')}>
      {!local && (
        <svg
          className="field-landscape"
          viewBox="0 0 600 480"
          preserveAspectRatio="xMaxYMax slice"
          aria-hidden="true"
        >
          <circle cx="410" cy="180" r="92" fill="#ffce64" />
          <path d="M0 245Q130 170 350 245T650 236V480H0" fill="#286248" />
          <path d="M0 334Q250 345 420 241T650 172V480H0" fill="#428057" />
          <path d="M0 230Q400 255 600 448V480H0" fill="#103e30" />
          <g stroke="#82ae79" strokeWidth="2" fill="none">
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} d={'M0 242 Q' + (250 - i * 22) + ' 268 ' + (600 - i * 61) + ' 500'} />
            ))}
          </g>
        </svg>
      )}
      {local && (
        <Image
          src="/massassi/heroHomeM.jpg"
          alt="Commerçante parmi des régimes de bananes"
          fill
          preload
          style={{ objectFit: 'cover' }}
        />
      )}
      <div className="field-wrap">
        <div>
          <p className="field-label">Distribution agricole · Dakar</p>
          <h1>Des produits frais pour votre activité</h1>
          <p>
            Commerçants, grossistes, restaurateurs, préparez vos achats selon vos volumes et regroupez
            vos besoins par secteur.
          </p>
          <Link href="/grocery/shop" className="field-btn">
            Découvrir le catalogue <FieldIcon name="arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
