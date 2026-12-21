'use client';

import { Children, useEffect, useRef, useState } from 'react';

const PER_PAGE = 8;

/* Catégories : pages de 8 (2 rangées de 4) en défilement horizontal, avec points de navigation.
   Apparition échelonnée au défilement, une seule fois ; sans JavaScript ou avec « réduire les animations », tout reste visible. */
export function CatsList({ children }: { children: React.ReactNode }) {
  const items = Children.toArray(children);
  const pages: React.ReactNode[][] = [];
  for (let i = 0; i < items.length; i += PER_PAGE) pages.push(items.slice(i, i + PER_PAGE));

  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const lists = Array.from(el.querySelectorAll('ul'));
    lists.forEach((l) => l.classList.add('is-armed'));
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        lists.forEach((l) => l.classList.add('is-in'));
        io.disconnect();
      }
    }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onScroll = () => {
    const el = track.current;
    if (el) setPage(Math.round(el.scrollLeft / el.clientWidth));
  };
  const go = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <div className="ho-cats-pager">
      <div className="ho-cats-track" ref={track} onScroll={onScroll}>
        {pages.map((p, i) => (
          <ul key={i} className="ho-cats-slider" aria-label={`Catégories de produits, page ${i + 1} sur ${pages.length}`}>{p}</ul>
        ))}
      </div>
      {pages.length > 1 && (
        <div className="ho-cats-dots" role="group" aria-label="Pages des catégories">
          {pages.map((_, i) => (
            <button key={i} type="button" className={i === page ? 'is-active' : ''} aria-label={`Page ${i + 1}`} aria-current={i === page} onClick={() => go(i)} />
          ))}
        </div>
      )}
    </div>
  );
}
