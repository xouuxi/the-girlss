export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export const EASE = [0.76, 0, 0.18, 1] as const;
export const scrollToEl = (el: Element) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 58, behavior: 'instant' });
