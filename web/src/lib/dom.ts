import { HEADER_HEIGHT } from '@/config/layout';

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const scrollToElement = (el: Element) =>
  scrollTo({ top: el.getBoundingClientRect().top + scrollY - HEADER_HEIGHT, behavior: 'instant' });
