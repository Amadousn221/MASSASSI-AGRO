function IconShippingBox({ size = 60 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M30 8.5L48.5 18.5V39.5L30 50L11.5 39.5V18.5L30 8.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 18.5L30 29L48.5 18.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M30 29V50"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="43" r="8" fill="white" stroke="currentColor" strokeWidth="2" />
      <path
        d="M40 43L43 46L48 39.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconHeadphones({ size = 60 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M11 34C11 21.2975 19.5 12.5 30 12.5C40.5 12.5 49 21.2975 49 34"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 34V44C11 46.2091 12.7909 48 15 48H18C20.2091 48 22 46.2091 22 44V34C22 31.7909 20.2091 30 18 30H15C12.7909 30 11 31.7909 11 34Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M49 34V44C49 46.2091 47.2091 48 45 48H42C39.7909 48 38 46.2091 38 44V34C38 31.7909 39.7909 30 42 30H45C47.2091 30 49 31.7909 49 34Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 25L27.5 28L30 21L32.5 28L35 25"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconShieldCheck({ size = 60 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M26.225 5.57502L13.75 10.275C10.875 11.35 8.52502 14.75 8.52502 17.8V36.375C8.52502 39.325 10.475 43.2 12.85 44.975L23.6 53C27.125 55.65 32.925 55.65 36.45 53L47.2 44.975C49.575 43.2 51.525 39.325 51.525 36.375V17.8C51.525 14.725 49.175 11.325 46.3 10.25L33.825 5.57502C31.7 4.80002 28.3 4.80002 26.225 5.57502Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.625 29.6751L26.65 33.7001L37.4 22.9501"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const features = [
  {
    id: 'shipping',
    icon: <IconShippingBox size={40} />,
    title: 'Livraisons groupées',
    description: 'Créneaux et zones à confirmer',
  },
  {
    id: 'support',
    icon: <IconHeadphones size={40} />,
    title: 'Achats professionnels',
    description: 'Grossistes, revendeurs et détaillants',
  },
  {
    id: 'secure',
    icon: <IconShieldCheck size={40} />,
    title: 'Conditions confirmées',
    description: 'Tarifs et quantités avant engagement',
  },
];

export function GroceryFeatures() {
  return (
    <section className="gf-section" aria-label="Nos engagements professionnels">
      <div className="container-main">
        <div className="gf-grid">
          {features.map((item) => (
            <div key={item.id} className="gf-item">
              <div className="gf-icon" aria-hidden="true">{item.icon}</div>
              <div className="gf-copy">
                <h2 className="gf-title">{item.title}</h2>
                <p className="gf-description">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .gf-section { background: #fff; border-bottom: 1px solid #e6e8e5; }
        .gf-grid { display: grid; grid-template-columns: 1fr; padding-block: 8px; }
        .gf-item { display: flex; align-items: center; gap: 15px; padding: 16px 0; min-width: 0; }
        .gf-item + .gf-item { border-top: 1px solid #e6e8e5; }
        .gf-icon { flex: 0 0 40px; color: #206b49; display: flex; align-items: center; justify-content: center; }
        .gf-copy { min-width: 0; }
        .gf-title { font-size: 15px; font-weight: 600; line-height: 1.35; color: #202420; margin: 0 0 4px; }
        .gf-description { font-size: 13px; line-height: 1.5; color: #5d645e; margin: 0; }
        @media (min-width: 750px) {
          .gf-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); padding-block: 26px; }
          .gf-item { padding: 0 18px; gap: 12px; }
          .gf-item:first-child { padding-left: 0; }
          .gf-item:last-child { padding-right: 0; }
          .gf-item + .gf-item { border-top: 0; border-left: 1px solid #e6e8e5; }
        }
        @media (min-width: 1100px) {
          .gf-item { padding-inline: 30px; gap: 18px; }
          .gf-title { font-size: 16px; }
          .gf-description { font-size: 14px; }
        }
      `}</style>
    </section>
  );
}
