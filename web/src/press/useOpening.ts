import { useEffect } from 'react';
import { lvh, reducedMotion } from '@/lib/dom';
import { clamp01, smooth } from '@/lib/math';
import { useGirlss } from '@/store/useGirlss';
import { createPress, keys, path } from './engine';
import { forPhoto, paintOpening } from './photo';

const open = () => document.documentElement.classList.remove('in-press');

/* On a phone the page keeps showing around the canvas (under the status bar, under the browser bar):
   while the press runs, the whole page goes dark, status bar included. */
const DARK = '#10150b';
function darken() {
  const root = document.documentElement;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const before = meta?.content ?? null;
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);
  }
  meta.content = DARK;
  root.classList.add('opening-on');
  return () => {
    root.classList.remove('opening-on');
    if (before === null) meta.remove();
    else meta.content = before;
  };
}

export function useOpening(ready: boolean) {
  const setPrinting = useGirlss(e => e.setPrinting);
  useEffect(() => {
    if (!ready) return;
    const frozen = new URLSearchParams(location.search).get('at');
    if (frozen === null && (reducedMotion || scrollY > 40 || location.hash)) return open();
    const canvas = document.createElement('canvas');
    canvas.className = 'opening fixed top-0 left-0 z-[100] block transform-gpu touch-none bg-[#10150b]';
    const press = createPress(canvas);
    if (!press) return open();

    const l = document.documentElement.clientWidth,
      h = lvh();
    const dpr = Math.min(devicePixelRatio, innerWidth <= 900 ? 1.5 : 2, press.max / (h * 2.2), press.max / (l * 1.14));
    const margin = 0.06,
      period = Math.round(h * 2 + 90);
    canvas.style.width = l + 'px';
    canvas.style.height = h + 'px';
    document.body.append(canvas);
    press.resize(l, h, dpr);
    press.build(l, h, margin);
    press.print(
      forPhoto(() => paintOpening(l, period, h, dpr, margin)),
      period,
    );
    const lighten = darken();
    const images = keys(l, h);

    const panel = document.createElement('div');
    panel.className =
      'panel eyebrow fixed inset-x-0 bottom-0 z-[101] flex items-center justify-between gap-4 px-(--gutter) py-3 pb-[calc(env(safe-area-inset-bottom,0px)+76px)] text-rose transition-opacity';
    panel.innerHTML = `<span class="min-w-[15em] mobile:min-w-0">Press running</span><b class="flex gap-1 mobile:hidden">${'<i class="h-4 w-[3px] bg-current"></i>'.repeat(24)}</b><button type="button" class="eyebrow border border-current px-4 py-2.5">Skip ↓︎</button>`;
    document.body.append(panel);
    const [state, gauge, skipButton] = panel.children as unknown as [HTMLElement, HTMLElement, HTMLButtonElement];

    const DURATION = 5600,
      D = period * 7;
    let start: number | null = null,
      done = false,
      frame = 0,
      timer = 0;
    const block = (e: Event) => e.preventDefault();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
      else if (/^(Arrow|Page|Home|End| )/.test(e.key)) e.preventDefault();
    };
    const width = innerWidth;
    const onResize = () => {
      if (innerWidth !== width) finish();
    };
    const release = () => {
      removeEventListener('wheel', block);
      removeEventListener('touchmove', block);
      removeEventListener('keydown', onKey);
      removeEventListener('resize', onResize);
    };
    const image = (k: number) => {
      const c = clamp01(k / 0.94),
        rest = D * (1 - k) ** 3,
        speed = (3 * D * (1 - k) ** 2) / (DURATION / 1000);
      press.draw({
        cam: path(images, c * 0.7 + smooth(c) * 0.3),
        travel: rest,
        speed,
        flat: smooth(clamp01((k - 0.72) / 0.22)),
        time: (k * DURATION) / 1000,
      });
      const n = Math.round((1 - k) ** 1.5 * 24);
      [...gauge.children].forEach((t, i) => ((t as HTMLElement).style.opacity = i < n ? '1' : '.18'));
      state.textContent = k < 0.5 ? 'Press running' : k < 0.9 ? 'Press slowing' : 'Press stopped · cut';
    };
    const step = (t: number) => {
      start ??= t;
      const k = clamp01((t - start) / DURATION);
      image(k);
      if (k >= 1) finish();
      else frame = requestAnimationFrame(step);
    };
    function finish() {
      if (done) return;
      done = true;
      cancelAnimationFrame(frame);
      image(1);
      lighten();
      release();
      panel.style.cssText = 'opacity:0;pointer-events:none';
      canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' });
      timer = window.setTimeout(cleanup, 260);
      setPrinting(false);
    }
    function cleanup() {
      canvas.remove();
      panel.remove();
      press!.release();
    }

    addEventListener('wheel', block, { passive: false });
    addEventListener('touchmove', block, { passive: false });
    addEventListener('keydown', onKey);
    addEventListener('resize', onResize);
    skipButton.addEventListener('click', finish);
    canvas.addEventListener('webglcontextlost', finish);

    if (frozen !== null) image(clamp01(+frozen));
    else {
      setPrinting(true);
      image(0);
      frame = requestAnimationFrame(step);
    }
    open();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      lighten();
      release();
      cleanup();
      setPrinting(false);
    };
  }, [ready, setPrinting]);
}
