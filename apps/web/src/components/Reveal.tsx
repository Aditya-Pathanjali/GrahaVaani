'use client';

import { useEffect } from 'react';

/**
 * Plays each [data-reveal] block's entrance once, when it is scrolled into view. The page is
 * complete without it: only blocks still below the screen are held back, and only when the
 * visitor has not asked for less motion.
 */
export function Reveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const blocks = [...document.querySelectorAll<HTMLElement>('[data-reveal]')]
      .filter((el) => el.getBoundingClientRect().top > innerHeight * 0.9);
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.setAttribute('data-reveal', 'in');
        seen.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    for (const el of blocks) {
      el.setAttribute('data-reveal', 'wait');
      seen.observe(el);
    }
    return () => {
      seen.disconnect();
      for (const el of blocks) el.setAttribute('data-reveal', '');
    };
  }, []);
  return null;
}
