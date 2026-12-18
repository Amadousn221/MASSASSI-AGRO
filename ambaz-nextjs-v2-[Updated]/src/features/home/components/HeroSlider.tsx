'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const slides = [
  { src: '/massassi/hero/massassi-hero-fruits-peches.webp', alt: 'Pêches fraîches dans un panier' },
  { src: '/massassi/hero/massassi-hero-legumes-frais.webp', alt: 'Assortiment de légumes frais' },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section className="massassi-hero m-on-dark" aria-labelledby="hero-title" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
      {slides.map((slide, i) => (
        <div key={slide.src} className={`massassi-hero-slide ${i === active ? 'is-active' : ''}`} aria-hidden="true">
          <Image src={slide.src} alt="" fill priority={i === 0} sizes="100vw" className="massassi-hero-bg" />
        </div>
      ))}
      <div className="massassi-hero-overlay" aria-hidden="true" />
      <div className="massassi-hero-inner container-main">
        <div className="massassi-hero-text">
          <h1 id="hero-title" className="massassi-hero-title">Grossiste fruits et légumes<br />pour les professionnels</h1>
          <a href="/pages/about" className="m-btn massassi-hero-cta">En savoir plus</a>
        </div>
      </div>
      <div className="massassi-hero-dots" role="group" aria-label="Choisir une image du bandeau">
        {slides.map((slide, i) => (
          <button key={slide.src} type="button" className={`massassi-hero-dot ${i === active ? 'is-active' : ''}`} aria-label={`Afficher l'image ${i + 1} : ${slide.alt}`} aria-pressed={i === active} onClick={() => setActive(i)} />
        ))}
      </div>
      <style>{`
        .massassi-hero { position:relative; display:flex; align-items:center; justify-content:center; width:100%; min-height:520px; overflow:hidden; background:#183e27; color:#fff; }
        .massassi-hero-slide { position:absolute; inset:0; opacity:0; transition:opacity 900ms ease; }
        .massassi-hero-slide.is-active { opacity:1; }
        .massassi-hero-bg { object-fit:cover; object-position:center; }
        .massassi-hero-overlay { position:absolute; inset:0; background:rgba(10,35,18,.4); pointer-events:none; }
        .massassi-hero-inner { position:relative; z-index:1; display:flex; justify-content:center; text-align:center; width:100%; padding-block:70px; }
        .massassi-hero-text { max-width:790px; }
        .massassi-hero-title { margin:0 0 28px; color:#fff; font-size:clamp(32px,4.2vw,52px); font-weight:600; letter-spacing:-.02em; line-height:1.18; text-wrap:balance; }
        .massassi-hero-cta { display:inline-flex; align-items:center; justify-content:center; min-height:44px; padding:0 26px; border:0; border-radius:2px; background:#8cbda9; color:#fff; font-size:13px; font-weight:600; letter-spacing:.03em; text-decoration:none; text-transform:uppercase; }
        .massassi-hero-cta:hover { background:#74a994; color:#fff; }
        .massassi-hero-cta:focus-visible,.massassi-hero-dot:focus-visible { outline:2px solid #fff; outline-offset:4px; }
        .massassi-hero-dots { position:absolute; z-index:2; bottom:22px; left:50%; transform:translateX(-50%); display:flex; gap:10px; }
        .massassi-hero-dot { width:11px; height:11px; padding:0; border:1px solid #fff; border-radius:50%; background:transparent; cursor:pointer; }
        .massassi-hero-dot.is-active { background:#fff; }
        @media(max-width:900px) { .massassi-hero { min-height:460px; } .massassi-hero-inner { padding-block:60px; } .massassi-hero-overlay { background:rgba(10,35,18,.5); } }
        @media(prefers-reduced-motion:reduce) { .massassi-hero-slide { transition:none; } }
      `}</style>
    </section>
  );
}
