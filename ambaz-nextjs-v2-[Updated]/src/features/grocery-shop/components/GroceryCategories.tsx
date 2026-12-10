'use client';

import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';

const categories = [
  { id: 'vegetables', label: 'Légumes', description: 'Produits maraîchers pour les marchés et commerces.', href: '/grocery/shop?category=Vegetables' },
  { id: 'fruits', label: 'Fruits', description: 'Fruits frais et de saison pour la revente.', href: '/grocery/shop?category=Fresh%20Fruits' },
  { id: 'grocery', label: 'Épicerie', description: 'Produits alimentaires pour votre approvisionnement.', href: '/grocery/shop?category=Grocery' },
] as const;

function ArrowUpRight() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg>;
}

// Original decorative vector illustrations until distinct, approved product photographs are available.
function CategoryVisual({ category }: { category: typeof categories[number]['id'] }) {
  return (
    <svg className="gc-illustration" viewBox="0 0 320 180" aria-hidden="true" focusable="false">
      {category === 'vegetables' ? <>
        <ellipse cx="160" cy="147" rx="108" ry="13" fill="#152d22" opacity=".09"/>
        <g transform="translate(13 6) rotate(-22 115 90)">
          <path d="M110 48c-32-20-52 15-29 45 5 7 19 34 31 42 10-10 26-38 30-54 5-21-7-39-32-33Z" fill="#d88b43"/>
          <path d="m109 49-13-28m15 28 4-33m-2 34 20-26" stroke="#497855" strokeWidth="8" strokeLinecap="round"/>
          <path d="m96 75 14 6m7 15 12 5" stroke="#a96132" strokeWidth="2.5" strokeLinecap="round"/>
        </g>
        <g transform="translate(32 3)">
          <path d="M161 65c-27-25-60-6-55 25 5 33 23 51 49 52 33 1 58-33 55-62-2-21-25-26-49-15Z" fill="#bd4938"/>
          <path d="m157 68 4-15 6 11 18-7-13 15-14-1-17-10Z" fill="#44744c"/>
          <path d="M131 85c-8 8-9 18-6 27" fill="none" stroke="#f0a18b" strokeWidth="5" strokeLinecap="round"/>
        </g>
        <g transform="translate(24 9)">
          <path d="M198 139c-19-20-22-44-7-56 4-22 24-28 35-10 18-11 35 4 30 23 16 14 6 38-16 43Z" fill="#567b4e"/>
          <path d="M224 139V85m0 35-24-18m24 6 16-13" fill="none" stroke="#a9be86" strokeWidth="3" strokeLinecap="round"/>
        </g>
      </> : category === 'fruits' ? <>
        <ellipse cx="160" cy="149" rx="104" ry="12" fill="#433c19" opacity=".09"/>
        <path d="M73 62c12 35 42 64 78 64 15 0 26-5 39-14-16 30-64 38-97 13-19-15-29-38-31-55Z" fill="#d8b441"/>
        <path d="M95 49c4 36 27 64 56 72 13 4 27 3 42-3-28 25-72 15-93-13-11-14-15-32-15-49Z" fill="#ecc95e"/>
        <path d="m65 65 17-13 12 3" stroke="#68764b" strokeWidth="5" fill="none" strokeLinecap="round"/>
        <circle cx="212" cy="101" r="42" fill="#de9346"/>
        <path d="M213 59c-12-17-26-17-36-12 5 12 18 18 36 12Z" fill="#548258"/>
        <path d="M212 61c2-7 5-13 12-19" fill="none" stroke="#46633b" strokeWidth="4" strokeLinecap="round"/>
        <path d="M188 84c-7 7-9 15-8 23" fill="none" stroke="#f5be7d" strokeWidth="4" strokeLinecap="round"/>
        <path d="M114 130c-3-24 13-42 36-42 19 0 36 14 36 33 0 20-24 30-44 27-16-1-25-7-28-18Z" fill="#769849"/>
        <path d="M146 88c1-12 7-18 17-23" stroke="#456a3c" strokeWidth="4" fill="none" strokeLinecap="round"/>
      </> : <>
        <ellipse cx="160" cy="151" rx="103" ry="12" fill="#553a1c" opacity=".09"/>
        <path d="M67 59h78l-7 19 16 59c3 12-5 16-18 16H79c-13 0-21-6-18-17l16-58Z" fill="#c5a26d"/>
        <path d="M76 78h61M74 62h64" stroke="#957649" strokeWidth="3"/>
        <rect x="84" y="97" width="48" height="31" rx="3" fill="#f5e7c7"/>
        <path d="M108 121v-17m0 12-8-7m8 3 8-8" stroke="#8b8357" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        <rect x="161" y="48" width="51" height="23" rx="5" fill="#557854"/>
        <path d="M161 71h51l5 11v57a12 12 0 0 1-12 12h-37a12 12 0 0 1-12-12V82Z" fill="#b88b43"/>
        <rect x="157" y="91" width="59" height="38" fill="#eee4c8"/>
        <path d="M175 110h23m-16 7h9" stroke="#9a7847" strokeWidth="3" strokeLinecap="round"/>
        <path d="M238 77h17v12l9 13v40a9 9 0 0 1-9 9h-17a9 9 0 0 1-9-9v-40l9-13Z" fill="#ceae65"/>
        <rect x="236" y="68" width="21" height="13" rx="2" fill="#687b4c"/>
        <path d="M230 113h33v19h-33Z" fill="#f7eacb"/>
      </>}
    </svg>
  );
}

export function GroceryCategories() {
  return (
    <section className="gc-section" aria-labelledby="gc-title">
      <div className="container-main">
        <div className="gc-heading-row">
          <div>
            <p className="gc-eyebrow">Le catalogue</p>
            <h2 className="gc-heading" id="gc-title">Des produits pour votre activité.</h2>
          </div>
          <Link href="/grocery/shop" className="gc-catalogue-link">Voir le catalogue <ArrowUpRight /></Link>
        </div>
        <Swiper slidesPerView={1.3} spaceBetween={16} breakpoints={{ 480: { slidesPerView: 2 }, 750: { slidesPerView: 3, spaceBetween: 18 }, 1200: { slidesPerView: 3, spaceBetween: 24 } }} loop={false} watchOverflow speed={400}>
          {categories.map((cat) => (
            <SwiperSlide key={cat.id}>
              <Link href={cat.href} className="gc-card">
                <div className={'gc-card-img-wrap gc-visual-' + cat.id}>
                  <CategoryVisual category={cat.id} />
                  <span className="gc-card-arrow"><ArrowUpRight /></span>
                </div>
                <div className="gc-card-copy">
                  <h3 className="gc-card-label">{cat.label}</h3>
                  <p className="gc-card-items">{cat.description}</p>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
      <style>{`
        .gc-section { background: #faf9f5; padding-block: clamp(36px, 5vw, 72px); }
        .gc-heading-row { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
        .gc-eyebrow { color: #206b49; font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; margin: 0 0 10px; }
        .gc-heading { color: #202a22; font-size: clamp(25px, 3.1vw, 42px); font-weight: 700; line-height: 1.17; letter-spacing: -.025em; margin: 0; }
        .gc-catalogue-link { display: inline-flex; align-items: center; gap: 6px; color: #203d2b; font-size: 14px; font-weight: 600; text-decoration: underline; text-underline-offset: 5px; white-space: nowrap; }
        .gc-catalogue-link:hover { color: #206b49; }
        .gc-section .swiper-wrapper { align-items: stretch; }
        .gc-section .swiper-slide { height: auto; }
        .gc-card { display: flex; flex-direction: column; height: 100%; border: 1px solid #e2e1d7; border-radius: 12px; overflow: hidden; background: #f5f2e9; text-decoration: none; color: inherit; }
        .gc-card-img-wrap { position: relative; aspect-ratio: 1.6; overflow: hidden; display: grid; place-items: center; }
        .gc-visual-vegetables { background: #e3ebdc; }
        .gc-visual-fruits { background: #f3e9cb; }
        .gc-visual-grocery { background: #eae0cf; }
        .gc-illustration { display: block; width: 100%; height: 100%; transition: transform 240ms ease; }
        .gc-card-arrow { position: absolute; top: 12px; right: 12px; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: #fff; color: #204b33; }
        .gc-card-copy { padding: 16px; flex: 1; }
        .gc-card-label { font-size: clamp(18px, 2vw, 23px); font-weight: 700; line-height: 1.25; letter-spacing: -.015em; color: #202a22; margin: 0 0 6px; }
        .gc-card-items { font-size: 14px; line-height: 1.55; color: #555e54; margin: 0; }
        .gc-card:focus-visible, .gc-catalogue-link:focus-visible { outline: 2px solid #206b49; outline-offset: -3px; }
        @media (hover: hover) { .gc-card:hover .gc-illustration { transform: scale(1.04); } }
        @media (prefers-reduced-motion: reduce) { .gc-illustration { transition: none; } }
        @media (min-width: 992px) { .gc-heading-row { margin-bottom: 32px; } .gc-card-copy { padding: 20px 22px 24px; } }
      `}</style>
    </section>
  );
}
