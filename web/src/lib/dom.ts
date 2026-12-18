import { HEADER_HEIGHT } from '@/config/layout';

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const scrollToElement = (el: Element) =>
  scrollTo({ top: el.getBoundingClientRect().top + scrollY - HEADER_HEIGHT, behavior: 'instant' });

let probe: HTMLElement | null = null;
/** The full screen height, even behind the mobile browser bars (100lvh), in pixels. */
export function lvh() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none';
    document.body.append(probe);
  }
  return Math.max(probe.offsetHeight, innerHeight, visualViewport?.height ?? 0, document.documentElement.clientHeight);
}
