export const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const serre = (v: number) => Math.max(0, Math.min(1, v));
export const doux = (k: number) => k * k * (3 - 2 * k);
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export const DOUX = [0.76, 0, 0.18, 1] as const;
export const vers = (el: Element) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 58, behavior: 'instant' });
