'use client';

import { useEffect, useRef } from 'react';

/* Apparition échelonnée des catégories au défilement, une seule fois.
   Sans JavaScript ou avec « réduire les animations », la liste reste visible. */
export function CatsList({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    el.classList.add('is-armed');
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add('is-in');
        io.disconnect();
      }
    }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <ul ref={ref} className="ho-cats-slider" aria-label="Catégories de produits">{children}</ul>;
}
