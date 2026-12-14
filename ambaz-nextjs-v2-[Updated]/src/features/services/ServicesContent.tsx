
import Image from 'next/image';
import Link from 'next/link';
import { Search, Layers, TrendingUp, Repeat, Handshake, MonitorSmartphone, ClipboardList, Eye, Compass, Warehouse, Ship, Sprout, UtensilsCrossed, BedDouble, Store } from 'lucide-react';

export type Profile = 'acheteurs' | 'fournisseurs';

const P = '/massassi/products/';

/* ───────── Contenus ───────── */

const buyerSolutions = [
  { Icon: Search, t: 'Recherche de produits', d: 'Nous consultons nos fournisseurs en fonction des produits, des quantités et des caractéristiques recherchés.' },
  { Icon: Layers, t: 'Regroupement des achats', d: 'Transmettez plusieurs besoins en produits agricoles dans une même demande afin de simplifier vos démarches.' },
  { Icon: TrendingUp, t: 'Opportunités commerciales', d: 'Nous recherchons les offres disponibles en tenant compte des volumes, des prix, des conditionnements et des conditions du marché.' },
  { Icon: Repeat, t: 'Approvisionnements récurrents', d: 'Communiquez-nous vos besoins réguliers afin que nous étudiions les possibilités d’approvisionnement adaptées à votre activité.' },
  { Icon: Handshake, t: 'Coordination commerciale', d: 'Nous facilitons les échanges nécessaires à la préparation et à la confirmation de votre commande.' },
  { Icon: MonitorSmartphone, t: 'Demandes digitalisées', d: 'Consultez notre offre et transmettez vos besoins à travers nos outils numériques.' },
];

const buyerBenefits = [
  { Icon: ClipboardList, t: 'Simplifier vos démarches', d: 'Centralisez vos besoins auprès d’un interlocuteur commercial.' },
  { Icon: Compass, t: 'Mieux préparer vos achats', d: 'Identifiez les produits, les volumes et les conditions adaptés à votre activité.' },
  { Icon: Eye, t: 'Gagner en visibilité', d: 'Disposez d’informations commerciales avant de confirmer votre commande.' },
];

const supplierProfiles = [
  { Icon: Warehouse, t: 'Grossistes agricoles', d: 'Professionnels disposant de produits agricoles en volume et de conditions commerciales adaptées aux achats en gros.' },
  { Icon: Ship, t: 'Importateurs et distributeurs', d: 'Acteurs proposant des produits agricoles issus de différents circuits d’approvisionnement.' },
  { Icon: Sprout, t: 'Fournisseurs locaux', d: 'Professionnels capables de proposer des produits correspondant aux besoins du marché et aux demandes des acheteurs.' },
  { Icon: UtensilsCrossed, t: 'Restaurants', d: 'Établissements de restauration qui préparent leurs approvisionnements en fonction de leurs besoins, des produits recherchés et des conditionnements disponibles.' },
  { Icon: BedDouble, t: 'Hôtels', d: 'Établissements hôteliers qui regroupent leurs achats de produits agricoles en fonction de leurs volumes et de leurs exigences.' },
  { Icon: Store, t: 'Commerces', d: 'Détaillants et commerçants qui regroupent plusieurs besoins dans une même demande et recherchent les produits adaptés à leur activité.' },
];

const supplierGains = [
  { Icon: TrendingUp, t: 'De nouvelles opportunités commerciales', d: 'Identifier des besoins d’achat correspondant aux produits disponibles.' },
  { Icon: Search, t: 'Une meilleure compréhension de la demande', d: 'Recueillir des informations sur les produits, les volumes et les caractéristiques recherchés par les professionnels.' },
  { Icon: Layers, t: 'Des échanges simplifiés', d: 'Centraliser les informations commerciales nécessaires à l’étude des opportunités d’approvisionnement.' },
];

/* ───────── Blocs communs ───────── */

/* Photo avec cadre vert décalé, à gauche ou à droite du texte */
function Editorial({ img, alt, side, children }: { img: string; alt: string; side: 'left' | 'right'; children: React.ReactNode }) {
  const photo = (
    <div className={`sv-ph sv-ph-${side}`}>
      <div className="sv-ph-img"><Image src={img} alt={alt} fill sizes="(max-width: 1023px) 100vw, 45vw" style={{ objectFit: 'cover' }} /></div>
    </div>
  );
  return (
    <div className="container-main sv-ed">
      {side === 'left' && photo}
      <div className="sv-text">{children}</div>
      {side === 'right' && photo}
    </div>
  );
}

type Item = { Icon: React.ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean }>; t: string; d: string };

/* Trois colonnes centrées, icône sur pastille claire */
function Trio({ title, items }: { title: string; items: Item[] }) {
  return (
    <div className="container-main">
      <h2 className="m-h2 sv-center">{title}</h2>
      <ul className="sv-trio">
        {items.map(({ Icon, t, d }) => (
          <li key={t}>
            <span className="sv-trio-i"><Icon size={28} strokeWidth={1.5} aria-hidden={true} /></span>
            <h3 className="m-h4">{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Liste éditoriale sur deux colonnes */
function Solutions({ eyebrow, title, items }: { eyebrow: string; title: string; items: Item[] }) {
  return (
    <div className="container-main">
      <div className="sv-head">
        <p className="m-eyebrow">{eyebrow}</p>
        <h2 className="m-h2">{title}</h2>
      </div>
      <ul className="sv-sol">
        {items.map(({ Icon, t, d }) => (
          <li key={t} tabIndex={0}>
            <Icon size={26} strokeWidth={1.5} aria-hidden={true} />
            <div>
              <h3 className="m-h4">{t}</h3>
              <p>{d}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Cta({ title, text, primary, secondary }: { title: string; text: string; primary: { label: string; href: string }; secondary?: { label: string; href: string } }) {
  return (
    <div className="container-main sv-cta-grid">
      <div>
        <h2 className="m-h2">{title}</h2>
        <p className="m-lead">{text}</p>
      </div>
      <div className="sv-cta-act">
        <Link href={primary.href} className="m-btn m-btn-auto">{primary.label}</Link>
        {secondary && <Link href={secondary.href} className="m-link">{secondary.label}</Link>}
      </div>
    </div>
  );
}

/* ───────── Univers acheteurs ───────── */

function BuyerUniverse() {
  return (
    <>
      <section className="m-section m-white" aria-labelledby="sv-b1">
        <Editorial side="left" img={P + 'oignons-sac-25kg.webp'} alt="Sacs d’oignons de 25 kg, conditionnement professionnel">
          <p className="m-eyebrow">Achats professionnels</p>
          <h2 id="sv-b1" className="m-h2">Concentrez-vous sur votre activité, simplifiez vos achats</h2>
          <p>La recherche de produits agricoles, la consultation de plusieurs fournisseurs et les variations des conditions du marché peuvent représenter une contrainte importante pour les professionnels.</p>
          <p>MASSASSI-AGRO facilite vos démarches en centralisant vos besoins et en recherchant les produits disponibles auprès de ses fournisseurs. Vous bénéficiez d’un interlocuteur commercial pour préparer vos achats en fonction de votre activité, des quantités recherchées et des conditions disponibles.</p>
          <Link href="/shop" className="m-link">Découvrir nos produits</Link>
        </Editorial>
      </section>

      <section className="m-section m-white" aria-labelledby="sv-b2">
        <Editorial side="right" img={P + 'pommes-carton.webp'} alt="Cartons de pommes">
          <h2 id="sv-b2" className="m-h3">Acheter en tenant compte des réalités du marché</h2>
          <p>Les conditions d’achat des produits agricoles évoluent en fonction des disponibilités, des volumes, des périodes et des offres proposées par les fournisseurs. Nous recherchons des solutions correspondant aux besoins exprimés, en étudiant :</p>
          <ul className="sv-bul">
            <li>les prix proposés ;</li>
            <li>les quantités disponibles ;</li>
            <li>les caractéristiques des produits ;</li>
            <li>les conditionnements ;</li>
            <li>les conditions commerciales.</li>
          </ul>
          <p>Notre objectif est de faciliter la prise de décision avant la confirmation de votre commande.</p>
        </Editorial>
      </section>

      <section className="m-section m-white" aria-label="Bénéfices pour les acheteurs">
        <Trio title="Des achats professionnels mieux organisés" items={buyerBenefits} />
      </section>

      <section className="m-section m-soft" aria-labelledby="sv-b3">
        <Solutions eyebrow="Ce que nous proposons" title="Des solutions pensées pour vos achats professionnels" items={buyerSolutions} />
      </section>

      <section className="m-section m-white sv-cta" aria-labelledby="sv-b7">
        <Cta title="Quels sont vos prochains besoins d’approvisionnement ?" text="Transmettez-nous les produits et les quantités recherchés. Nous étudierons les possibilités d’approvisionnement adaptées à votre activité." primary={{ label: 'Préparer ma demande', href: '/pages/contact' }} secondary={{ label: 'Consulter nos produits', href: '/shop' }} />
      </section>
    </>
  );
}

/* ───────── Univers fournisseurs ───────── */

function SupplierUniverse() {
  return (
    <>
      <section className="m-section m-white" aria-labelledby="sv-s1">
        <Editorial side="left" img={P + 'raisins-rouges-carton.webp'} alt="Cartons de raisins">
          <p className="m-eyebrow">Fournisseurs et distributeurs</p>
          <h2 id="sv-s1" className="m-h2">Rapprocher vos produits des besoins du marché</h2>
          <p>MASSASSI-AGRO souhaite développer des relations commerciales avec les fournisseurs de produits agricoles afin de faciliter l’accès à de nouvelles opportunités auprès des acheteurs professionnels.</p>
          <p>Nous identifions les offres disponibles et les rapprochons des demandes exprimées par les grossistes, commerçants, revendeurs et établissements professionnels, avec des échanges fondés sur la transparence, la coordination et des conditions commerciales clairement définies.</p>
          <Link href="/pages/contact" className="m-btn m-btn-secondary m-btn-auto">Échanger avec notre équipe</Link>
        </Editorial>
      </section>

      <section className="m-section m-white" aria-labelledby="sv-s2">
        <Editorial side="right" img={P + 'grenades-caisse.webp'} alt="Caisses de grenades">
          <h2 id="sv-s2" className="m-h3">Construire des échanges commerciaux structurés</h2>
          <p>Nous recueillons les informations relatives aux produits, aux volumes et aux conditionnements disponibles, puis nous rapprochons les offres des fournisseurs des besoins exprimés par les acheteurs professionnels.</p>
          <p>Lorsque les conditions d’achat sont confirmées, nous facilitons les échanges commerciaux nécessaires. Nous développons progressivement des relations fondées sur la clarté des échanges et le respect des conditions convenues.</p>
        </Editorial>
      </section>

      <section className="m-section m-white" aria-label="Opportunités pour les fournisseurs">
        <Trio title="Faciliter l’accès aux demandes professionnelles" items={supplierGains} />
      </section>

      <section className="m-section m-soft" aria-labelledby="sv-s3">
        <Solutions eyebrow="Notre réseau d’approvisionnement" title="Des fournisseurs adaptés aux besoins des professionnels" items={supplierProfiles} />
      </section>

      <section className="m-section m-white sv-cta" aria-labelledby="sv-s6">
        <Cta title="Vous proposez des produits agricoles en gros ?" text="Présentez-nous votre activité et vos disponibilités. Échangeons sur les possibilités de collaboration avec MASSASSI-AGRO." primary={{ label: 'Proposer mes produits', href: '/pages/contact' }} />
      </section>
    </>
  );
}

/* ───────── Page ───────── */

export function ServicesContent({ profile }: { profile: Profile }) {
  const tabs = [
    { k: 'acheteurs' as const, label: 'Solutions pour les acheteurs', href: '/solutions' },
    { k: 'fournisseurs' as const, label: 'Solutions pour les fournisseurs', href: '/solutions/fournisseurs' },
  ];

  return (
    <div className="sv">
      <section className="sv-hero m-white" aria-labelledby="sv-h1">
          <div className="sv-hero-photo">
            <Image src="/massassi/hero-home.jpg" alt="Récolte de bananes vertes, produit agricole du marché de gros" fill priority sizes="(max-width: 900px) 100vw, 40vw" style={{ objectFit: 'cover', objectPosition: '75% 40%' }} />
          </div>
        <div className="container-main sv-hero-grid">
          <div className="sv-hero-copy">
            <p className="m-eyebrow m-rise">Nos services</p>
            <h1 id="sv-h1" className="sv-h1 m-rise m-rise-2">Des solutions pour faciliter les échanges agricoles</h1>
            <p className="m-lead m-rise m-rise-3">
              MASSASSI-AGRO accompagne les professionnels dans leurs achats et facilite les échanges avec les fournisseurs de produits agricoles. Notre approche repose sur la connaissance du marché, la coordination commerciale et la simplification des démarches d’approvisionnement.
            </p>
          </div>
        </div>
      </section>

      <nav className="sv-tabs" aria-label="Choisir un univers">
        <div className="container-main sv-tabs-in">
          {tabs.map((t, i) => (
            <Link key={t.k} href={t.href} scroll={false} aria-current={profile === t.k ? 'page' : undefined} className={profile === t.k ? 'is-on' : ''}>
              <span className="sv-tab-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{t.label}
            </Link>
          ))}
        </div>
      </nav>

      <div key={profile} className="sv-universe">
        {profile === 'acheteurs' ? <BuyerUniverse /> : <SupplierUniverse />}
      </div>

      <style>{`
        .sv { color: var(--m-ink); }
        .sv p { margin: 0; }
        .sv .m-section { margin-top: 0 !important; }
        .sv .m-white + .m-white, .sv .m-soft + .m-soft { padding-top: 24px; }

        /* Hero compact */
        .sv-hero { position: relative; overflow: hidden; min-height: 400px; display: flex; align-items: center; padding-block: 48px; }
        .sv-hero-grid { position: relative; z-index: 1; width: 100%; }
        .sv-hero-copy { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
        .sv-h1 { margin: 0; font-size: var(--m-fs-h1); font-weight: 600; line-height: 1.15; text-wrap: balance; max-width: 520px; }
        .sv-hero-copy { max-width: 540px; }
        .sv-hero-copy::after { content: ''; order: 2; }
        .sv-h1 + .m-lead { padding-top: 0; }
        .sv-hero-photo { position: absolute; top: 0; right: 0; bottom: 0; width: 52%; }
        .sv-hero-photo::before { content: ''; position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, #fff 0%, rgba(255,255,255,0) 40%); }

        /* Onglets institutionnels */
        .sv-tabs { border-block: 1px solid var(--m-line); background: var(--m-soft); }
        .sv-tabs-in { display: flex; justify-content: center; gap: 48px; }
        .sv-tabs a { position: relative; display: flex; align-items: center; gap: 10px; min-height: 56px; font-size: 15.5px; font-weight: 500; color: var(--m-ink); text-decoration: none; transition: color 180ms var(--m-ease); }
        .sv-tabs a::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: var(--m-green); transform: scaleX(0); transform-origin: left; transition: transform 260ms var(--m-ease); }
        .sv-tabs a:hover { color: var(--m-green); }
        .sv-tabs a.is-on { font-weight: 600; color: var(--m-green); }
        .sv-tabs a.is-on::after { transform: scaleX(1); }
        .sv-tabs a:focus-visible { outline: 2px solid var(--m-ink); outline-offset: 2px; }
        .sv-tab-n { font-size: var(--m-fs-small); color: var(--m-green); font-variant-numeric: tabular-nums; }

        .sv-universe { animation: svIn 280ms var(--m-ease); }
        @keyframes svIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

        .sv-head { padding-bottom: 28px; }
        .sv-head .m-h2 { margin-top: 12px; max-width: 620px; }
        .sv-center { text-align: center; max-width: 640px; margin: 0 auto 32px; text-wrap: balance; }

        /* Bloc éditorial : photo avec cadre vert décalé */
        .sv-ed { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 72px; align-items: center; }
        .sv-text .m-eyebrow { margin-bottom: -4px; }
        .sv-text { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; font-size: var(--m-fs-body); line-height: 1.7; }
        .sv-bul { margin: 0; padding-left: 20px; display: grid; gap: 4px; }
        .sv-bul li::marker { color: var(--m-green); }
                .sv-ph { position: relative; }
        .sv-ph-img { position: relative; aspect-ratio: 16 / 11; border-radius: var(--m-radius); overflow: hidden; box-shadow: 0 18px 40px -24px rgba(26, 26, 26, 0.35); background: var(--m-soft); }
        .sv-ph-img img { transition: transform 600ms var(--m-ease); }
        .sv-ph:hover .sv-ph-img img { transform: scale(1.03); }

        /* Trois colonnes centrées */
        .sv-trio { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 40px; margin: 0; padding: 0; list-style: none; text-align: center; }
        .sv-trio li { display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .sv-trio-i { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--m-soft); color: var(--m-green); transition: background-color 220ms var(--m-ease), color 220ms var(--m-ease); }
        .sv-trio li:hover .sv-trio-i { background: var(--m-green); color: #fff; }
        .sv-trio h3 { margin: 0; }
        .sv-trio p { font-size: 15px; line-height: 1.65; max-width: 340px; }

        /* Solutions : liste éditoriale à deux colonnes */
        .sv-sol { display: grid; grid-template-columns: 1fr 1fr; column-gap: 64px; margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--m-line); }
        .sv-sol li { display: flex; gap: 18px; padding: 24px 0; border-bottom: 1px solid var(--m-line); outline: none; transition: padding-left 220ms var(--m-ease); }
        .sv-sol li svg { flex: none; color: var(--m-green); margin-top: 2px; }
        .sv-sol li:hover, .sv-sol li:focus-visible { padding-left: 8px; }
        .sv-sol h3 { margin: 0 0 6px; }
        .sv-sol p { font-size: 15px; line-height: 1.65; }

        /* CTA */
        .sv-cta { border-top: 1px solid var(--m-line); }
        .sv-cta-grid { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: 48px; align-items: center; }
        .sv-cta .m-lead { margin-top: 14px; max-width: 600px; }
        .sv-cta-act { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }

        @media (max-width: 1023px) {
          .sv-ed, .sv-cta-grid { grid-template-columns: 1fr; gap: 32px; }
          .sv-ed .sv-ph-right { order: -1; }
          .sv-trio { grid-template-columns: 1fr; gap: 32px; }
          .sv-hero { display: block; padding-block: 0 32px; min-height: 0; }
          .sv-hero-photo { position: relative; width: 100%; height: 220px; }
          .sv-hero-photo::before { background: linear-gradient(180deg, rgba(255,255,255,0) 60%, #fff 100%); }
          .sv-hero-grid { padding-top: 8px; }
          .sv-hero-photo { order: -1; }
          .sv-sol { grid-template-columns: 1fr; }
        }
        @media (max-width: 639px) {
          .sv-tabs-in { gap: 0; }
          .sv-tabs a { flex: 1; justify-content: center; text-align: center; font-size: 14px; padding: 8px 6px; min-height: 60px; flex-direction: column; gap: 2px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .sv-universe { animation: none; }
          .sv-tabs a::after, .sv-ph-img img, .sv-sol li, .sv-trio-i { transition: none; }
        }
      `}</style>
    </div>
  );
}
