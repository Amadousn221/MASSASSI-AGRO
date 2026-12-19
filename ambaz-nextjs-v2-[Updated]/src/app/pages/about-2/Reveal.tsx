'use client';

import { useEffect, useRef } from 'react';

/* Apparition douce au scroll, une seule fois. Sans JavaScript ou avec « réduire les animations »,
   le contenu reste visible : la classe is-armed n'est posée qu'une fois l'observateur prêt. */
export function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    el.classList.add('is-armed');
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add('is-in');
        io.disconnect();
      }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`a2-reveal ${className}`} style={{ ['--d' as string]: `${delay}ms` }}>{children}</div>;
}
