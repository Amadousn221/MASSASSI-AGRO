'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

/* Slider des prix de la semaine : défilement natif (scroll-snap) + points de navigation.
   Un point correspond à une « page » de la largeur visible ; masqué sur mobile (grille 2 colonnes, sans défilement). */
export function OffersSlider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const [active, setActive] = useState(0);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el || el.clientWidth === 0) return;
    const count = Math.max(1, Math.ceil((el.scrollWidth - 2) / el.clientWidth));
    setPages(count);
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setActive(atEnd && count > 1 ? count - 1 : Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth)));
  }, []);

  useEffect(() => {
    measure();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <>
      <div className="ho-product-grid" ref={ref} onScroll={measure}>{children}</div>
      {pages > 1 && (
        <div className="ho-dots" role="group" aria-label="Navigation du slider des prix de la semaine">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              className="ho-dot"
              aria-label={`Page ${i + 1} sur ${pages}`}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </>
  );
}
