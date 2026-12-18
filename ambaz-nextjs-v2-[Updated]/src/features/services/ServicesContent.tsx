import { HeroBreadcrumb } from '@/components/layout/HeroBreadcrumb';

import Image from 'next/image';
import Link from 'next/link';
import { FaqSection } from '@/features/home/components/FaqSection';
import { Search, Layers, TrendingUp, Repeat, Handshake, MonitorSmartphone, ClipboardList, Eye, Compass, Warehouse, Ship, Sprout, Leaf, UsersRound } from 'lucide-react';

export type Profile = 'acheteurs' | 'fournisseurs';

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
  { Icon: Eye, t: 'Voir les prix', d: 'Consultez les prix affichés sur le site avant de passer commande.' },
];

const supplierProfiles = [
  { Icon: Warehouse, t: 'Grossistes agricoles', d: 'Professionnels disposant de produits agricoles en volume et de conditions commerciales adaptées aux achats en gros.' },
  { Icon: Ship, t: 'Importateurs et distributeurs', d: 'Acteurs proposant des produits agricoles issus de différents circuits d’approvisionnement.' },
  { Icon: Sprout, t: 'Fournisseurs locaux', d: 'Professionnels capables de proposer des produits correspondant aux besoins du marché et aux demandes des acheteurs.' },
  { Icon: UsersRound, t: 'Coopératives agricoles', d: 'Groupements de producteurs capables de réunir des volumes pour répondre aux demandes des acheteurs professionnels.' },
];

const supplierGains = [
  { Icon: TrendingUp, t: 'De nouvelles opportunités commerciales', d: 'Identifier des besoins d’achat correspondant aux produits disponibles.' },
  { Icon: Search, t: 'Une meilleure compréhension de la demande', d: 'Recueillir des informations sur les produits, les volumes et les caractéristiques recherchés par les professionnels.' },
  { Icon: Layers, t: 'Des échanges simplifiés', d: 'Centraliser les informations commerciales nécessaires à l’étude des opportunités d’approvisionnement.' },
];

const buyerFaq = [
  { q: 'Que faites-vous pour les acheteurs ?', a: 'Vous choisissez vos produits et passez commande sur le site. Nous recevons la commande, vérifions les disponibilités et la validons.' },
  { q: 'Puis-je regrouper plusieurs besoins dans une même demande ?', a: 'Oui. Vous pouvez transmettre plusieurs produits en une seule demande, afin de simplifier vos démarches.' },
  { q: 'Y a-t-il un minimum de commande ?', a: 'Oui. Nous vendons uniquement en gros, par volume, avec un minimum de commande par produit. Il vous est communiqué avec la confirmation de la commande.' },
  { q: 'Puis-je mettre en place des approvisionnements réguliers ?', a: 'Oui. Communiquez-nous vos besoins réguliers : nous étudions avec nos fournisseurs les possibilités adaptées à votre activité.' },
  { q: 'Qui organise le transport ?', a: 'Le client peut venir avec son propre moyen de transport ou demander à MASSASSI-AGRO d’organiser la livraison. Dans les deux cas, les frais de transport sont à la charge du client et précisés avant l’expédition.' },
];

const supplierFaq = [
  { q: 'Quels fournisseurs recherchez-vous ?', a: 'Des grossistes agricoles, des importateurs et distributeurs, ainsi que des fournisseurs locaux capables de proposer des produits adaptés aux besoins du marché.' },
  { q: 'Comment proposer mes produits ?', a: 'Passez par la page Contact en présentant votre activité, vos produits, vos volumes et vos conditionnements disponibles.' },
  { q: 'Pour quels acheteurs travaillez-vous ?', a: 'Pour des professionnels : grossistes, revendeurs, restaurants et hôtels. Nous ne vendons ni au détail ni aux particuliers.' },
  { q: 'Comment se déroulent les échanges ?', a: 'Nous recueillons les informations sur vos produits, puis nous les rapprochons des demandes des acheteurs. Lorsque les conditions d’achat sont confirmées, nous facilitons les échanges nécessaires.' },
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
      <div className="sv-sep" aria-hidden="true"><span /><Leaf size={22} strokeWidth={1.5} /><span /></div>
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

/* ───────── Univers acheteurs ───────── */

function BuyerUniverse() {
  return (
    <>
      <section id="devenir-client" className="m-section m-white" aria-labelledby="sv-client-title" style={{scrollMarginTop:100}}>
        <div className="container-main" style={{maxWidth:920}}>
          <p className="m-eyebrow">Devenir client</p>
          <h2 id="sv-client-title" className="m-h2">Achetez vos fruits et légumes en gros</h2>
          <p>MASSASSI-AGRO s’adresse aux grossistes, revendeurs, commerçants, restaurants et hôtels. Consultez les produits et leurs conditionnements, puis composez votre commande directement sur le site.</p>
          <p>Après réception, notre équipe vérifie les disponibilités et confirme les conditions de votre commande.</p>
          <Link href="/shop" className="m-btn m-btn-secondary m-btn-auto">Voir les produits</Link>
        </div>
      </section>
      <section id="commandes-livraisons" className="m-section m-soft" aria-labelledby="sv-order-title" style={{scrollMarginTop:100}}>
        <div className="container-main" style={{maxWidth:920}}>
          <p className="m-eyebrow">Commandes & livraisons</p>
          <h2 id="sv-order-title" className="m-h2">Une commande simple, deux solutions de transport</h2>
          <p>Ajoutez les produits souhaités au panier, indiquez vos quantités et transmettez votre commande. Nous vérifions les disponibilités avant confirmation.</p>
          <p>Après confirmation, le client choisit son propre transport ou une livraison organisée par MASSASSI-AGRO. Les frais de transport restent à sa charge ; ils sont communiqués selon les modalités retenues, sans montant inventé sur le site.</p>
          <Link href="/shop" className="m-btn m-btn-secondary m-btn-auto">Préparer ma commande</Link>
        </div>
      </section>
      <section className="m-section m-white" aria-labelledby="sv-b1">
        <Editorial side="left" img="/massassi/editorial/produce-delivery.webp" alt="Caisses de fruits et légumes près d’un camion de livraison">
          <p className="m-eyebrow">Achats professionnels</p>
          <h2 id="sv-b1" className="m-h2">Concentrez-vous sur votre activité, simplifiez vos achats</h2>
          <p>La recherche de produits agricoles, la consultation de plusieurs fournisseurs et les variations des conditions du marché peuvent représenter une contrainte importante pour les professionnels.</p>
          <p>MASSASSI-AGRO facilite vos démarches en centralisant vos besoins et en recherchant les produits disponibles auprès de ses fournisseurs. Vous bénéficiez d’un interlocuteur commercial pour préparer vos achats en fonction de votre activité, des quantités recherchées et des conditions disponibles.</p>
          <Link href="/shop" className="m-link">Découvrir nos produits</Link>
        </Editorial>
      </section>

      <section className="m-section m-soft" aria-labelledby="sv-b2">
        <Editorial side="right" img="/massassi/editorial/citrus-packing.webp" alt="Conditionnement d’agrumes dans un entrepôt">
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

      <FaqSection white eyebrow="Nos services" title="Questions sur nos services" desc="Les réponses aux questions que posent les acheteurs sur notre manière de travailler." items={buyerFaq} contactText="Écrivez-nous depuis la page Contact." />
    </>
  );
}

/* ───────── Univers fournisseurs ───────── */

function SupplierUniverse() {
  return (
    <>
      <section className="m-section m-white" aria-labelledby="sv-s1">
        <Editorial side="left" img="/massassi/editorial/produce-warehouse.webp" alt="Entrepôt de fruits et légumes en gros">
          <p className="m-eyebrow">Fournisseurs et distributeurs</p>
          <h2 id="sv-s1" className="m-h2">Rapprocher vos produits des besoins du marché</h2>
          <p>MASSASSI-AGRO souhaite développer des relations commerciales avec les fournisseurs de produits agricoles afin de faciliter l’accès à de nouvelles opportunités auprès des acheteurs professionnels.</p>
          <p>Nous identifions les offres disponibles et les rapprochons des demandes exprimées par les grossistes, revendeurs, restaurants et hôtels, avec des échanges fondés sur la transparence, la coordination et des conditions commerciales clairement définies.</p>
          <Link href="/pages/contact" className="m-btn m-btn-secondary m-btn-auto">Échanger avec notre équipe</Link>
        </Editorial>
      </section>

      <section className="m-section m-soft sv-supplier-exchange" aria-labelledby="sv-s2">
        <Editorial side="right" img="/massassi/editorial/market-delivery.webp" alt="Marché de gros et livraison de produits frais">
          <h2 id="sv-s2" className="m-h3">Construire des échanges commerciaux structurés</h2>
          <p>Nous recueillons les informations relatives aux produits, aux volumes et aux conditionnements disponibles, puis nous rapprochons les offres des fournisseurs des besoins exprimés par les acheteurs professionnels.</p>
          <p>Lorsque les conditions d’achat sont confirmées, nous facilitons les échanges commerciaux nécessaires. Nous développons progressivement des relations fondées sur la clarté des échanges et le respect des conditions convenues.</p>
          <ul className="sv-bul">
            <li>Les produits et les volumes proposés par le fournisseur</li>
            <li>Les besoins exprimés par les acheteurs professionnels</li>
            <li>Les prix et les conditions de vente convenus</li>
            <li>Les modalités de remise et de transport</li>
          </ul>
        </Editorial>
      </section>

      <section className="m-section m-white" aria-label="Opportunités pour les fournisseurs">
        <Trio title="Faciliter l’accès aux demandes professionnelles" items={supplierGains} />
      </section>

      <section className="m-section m-soft" aria-labelledby="sv-s3">
        <Solutions eyebrow="Notre réseau d’approvisionnement" title="Des fournisseurs adaptés aux besoins des professionnels" items={supplierProfiles} />
      </section>

      <FaqSection white eyebrow="Fournisseurs" title="Questions des fournisseurs" desc="Les réponses aux questions que posent les fournisseurs avant de collaborer avec MASSASSI-AGRO." items={supplierFaq} contactText="Écrivez-nous depuis la page Contact." />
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
      <section className="sv-hero m-on-dark" aria-labelledby="sv-h1">
        <div className="sv-hero-text container-main">
          <div className="sv-hero-copy">
            <HeroBreadcrumb current="Nos services" />
            <h1 id="sv-h1" className="sv-h1 m-rise m-rise-2">Nos services</h1>
            <p className="m-lead m-rise m-rise-2">
              MASSASSI-AGRO accompagne les professionnels dans leurs achats et facilite les échanges avec les fournisseurs de produits agricoles. Notre approche repose sur la connaissance du marché, la coordination commerciale et la simplification des démarches d’approvisionnement.
            </p>
          </div>
        </div>
        <div className="sv-hero-photo">
          <Image src="/massassi/editorial/supplier-portrait.webp" alt="Fournisseur devant des sacs de fruits et légumes au marché" fill priority sizes="(max-width: 900px) 100vw, 55vw" style={{ objectFit: 'cover', objectPosition: '70% 50%' }} />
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

        /* Hero : même principe que la page À propos */
        .sv-hero { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); min-height: 380px; overflow: hidden; background: #1b4d28; }
        .sv-hero-text { position: relative; z-index: 2; display: flex; align-items: center; padding-block: 48px; margin-inline: 0; max-width: none; width: 100%; }
        .sv-hero-copy { width: 50%; padding-right: 40px; padding-left: max(20px, calc((100vw - 1320px) / 2)); display: flex; flex-direction: column; align-items: flex-start; gap: 20px; }
        .sv-h1 { margin: 0; font-size: var(--m-fs-h1); font-weight: 600; line-height: 1.15; letter-spacing: -0.01em; text-wrap: balance; color: #fff; max-width: 20ch; }
        .sv-h1::after { content: ''; display: block; width: 160px; height: 2px; margin-top: 20px; background: #fff; }
        .sv-hero-copy .m-lead { font-size: 18px; line-height: 1.65; max-width: 52ch; color: rgba(255,255,255,0.92); }
        .sv-hero-photo { position: absolute; top: 0; right: 0; bottom: 0; width: 50%; z-index: 0; }
        .sv-hero-photo::before { content: ''; position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, #1b4d28 0%, rgba(27,77,40,0.6) 18%, rgba(27,77,40,0) 55%), rgba(22, 78, 34, 0.25); }

        /* Séparateur feuille sous les titres centrés */
        .sv-sep { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 40px; color: var(--m-green); }
        .sv-sep span { display: block; width: 56px; height: 2px; background: var(--m-green); }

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
        .sv-center { text-align: center; max-width: none; margin: 0 auto 16px; text-wrap: wrap; }
        @media (min-width: 720px) { .sv-center { white-space: nowrap; } }

        /* Bloc éditorial : photo avec cadre vert décalé */
        .sv-ed { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 72px; align-items: center; }
        .sv-text .m-eyebrow { margin-bottom: -4px; }
        .sv-text { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; font-size: var(--m-fs-body); line-height: 1.7; }
        .sv-bul { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
        .sv-bul li { position: relative; padding-left: 28px; }
        .sv-bul li::before { content: ""; position: absolute; left: 0; top: 0.2em; width: 1.1em; height: 1.1em; background-color: var(--m-green); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27black%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M5 12h14M13 6l6 6-6 6%27/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27black%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M5 12h14M13 6l6 6-6 6%27/%3E%3C/svg%3E") center / contain no-repeat; }
                .sv-ph { position: relative; }
        .sv-ph-img { position: relative; aspect-ratio: 16 / 11; border-radius: var(--m-radius); overflow: hidden; box-shadow: 0 18px 40px -24px rgba(26, 26, 26, 0.35); background: var(--m-soft); }
        .sv-supplier-exchange .sv-ed { align-items: stretch; }
        .sv-supplier-exchange .sv-ph { min-height: 0; }
        .sv-supplier-exchange .sv-ph-img { position: absolute; inset: 0; aspect-ratio: auto; }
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
          .sv-supplier-exchange .sv-ph { aspect-ratio: 16 / 11; }
          .sv-supplier-exchange .sv-ph-img { position: relative; width: 100%; height: 100%; }
          .sv-ed, .sv-cta-grid { grid-template-columns: 1fr; gap: 32px; }
          .sv-ed .sv-ph-right { order: -1; }
          .sv-trio { grid-template-columns: 1fr; gap: 32px; }
          .sv-sol { grid-template-columns: 1fr; }
          .sv-sol { grid-template-columns: 1fr; }
        }
        @media (max-width: 900px) {
          .sv-hero { min-height: 0; }
          .sv-hero-text { padding-block: 32px; }
          .sv-hero-copy { padding: 0 20px; width: 100%; }
          .sv-hero-photo { width: 100%; }
          .sv-hero-photo::before { background: rgba(22, 78, 34, 0.78); }
        }
        @media (max-width: 639px) {
          .sv-tabs-in { gap: 0; }
          .sv-tabs a { flex: 1; justify-content: center; text-align: center; font-size: 14px; padding: 8px 6px; min-height: 60px; flex-direction: column; gap: 2px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .sv-universe { animation: none; }
          .sv-tabs a::after, .sv-ph-img img, .sv-sol li, .sv-trio-i { transition: none; }
        }
      
        /* Compact internal hero */
        .sv-hero{min-height:270px;}
        .sv-hero-text,.sv-hero-inner{padding-top:30px;padding-bottom:30px;}
        .sv-hero-copy{gap:10px;}
        .sv-hero h1,.sv-h1{font-size:clamp(27px,2.8vw,36px);line-height:1.2;letter-spacing:-.02em;}
        .sv-hero h1::after,.sv-h1::after{width:75px;margin-top:12px;}
        .sv-hero-copy p,.sv-hero-copy .m-lead{font-size:14px;line-height:1.65;max-width:58ch;}
        .sv-hero-photo{width:54%;}
        @media(max-width:900px){.sv-hero{min-height:270px;}.sv-hero-photo{width:100%;}.sv-hero-text,.sv-hero-inner{padding-top:28px;padding-bottom:28px;}}
        @media(max-width:600px){.sv-hero{min-height:260px;}.sv-hero-copy p,.sv-hero-copy .m-lead{font-size:13px;}}
        /* Editorial hero reference: About V2, reduced by 10% */
        .sv-hero{min-height:396px;background:#18462c;color:#fff;display:flex;align-items:center;overflow:hidden;position:relative;}
        .sv-hero-inner,.sv-hero-text{padding-top:48px;padding-bottom:48px;}
        .sv-hero-photo{width:55%;}
        .sv-hero-photo:before,.sv-hero-photo:after{background:linear-gradient(90deg,#18462c 0%,rgba(24,70,44,.65) 22%,rgba(24,70,44,.05) 100%);}
        .sv-hero h1,.sv-h1{font-size:clamp(32px,3.5vw,47px);line-height:1.14;letter-spacing:-.035em;}
        .sv-hero-copy p,.sv-hero-copy .m-lead{font-size:15px;line-height:1.75;}
        @media(max-width:900px){.sv-hero{min-height:360px;}.sv-hero-photo{width:100%;}.sv-hero-photo:before,.sv-hero-photo:after{background:rgba(24,70,44,.78);}}
        @media(max-width:600px){.sv-hero{min-height:340px;}.sv-hero-inner,.sv-hero-text{padding-top:35px;padding-bottom:35px;}.sv-hero h1,.sv-h1{font-size:32px;}}

      `}
</style>
    </div>
  );
}
