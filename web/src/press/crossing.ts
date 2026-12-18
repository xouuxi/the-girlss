import { HEADER_HEIGHT } from '@/config/layout';
import { clamp01 } from '@/lib/math';
import { createPress, type Press } from './engine';

/* The scroll-driven machine between two sheets. */
export interface Driver {
  press: Press;
  l: number;
  h: number;
  draw(k: number, pace: number, time: number): void;
}

export function measures(press: Press, sheet: Element) {
  const l = document.documentElement.clientWidth,
    h = Math.round(sheet.getBoundingClientRect().height);
  return { l, h, dpr: Math.min(devicePixelRatio, l <= 900 ? 1.25 : 1.75, press.max / (h * 2.4), press.max / (l * 1.14)) };
}

/**
 * Lays down a fixed canvas and moves it forward between "startEl" and "arrival".
 * The machine is only built when we get close. Returns the cleanup function.
 */
export function follow(
  section: Element,
  startEl: Element,
  arrival: Element,
  prepare: (press: Press) => Driver,
  keepEnd = false,
  pinned = false,
) {
  let canvas: HTMLCanvasElement | null = null;
  let ready: Driver | null = null;
  let eased: number | null = null;
  let frame = 0,
    last = 0;

  const dispose = () => {
    ready?.press.release();
    canvas?.remove();
    ready = canvas = null;
  };
  const prepareCanvas = () => {
    canvas = document.createElement('canvas');
    /* "pinned": the canvas lives inside the section and sticks to it, so the browser itself keeps it glued to the page while scrolling (no lag on phones) */
    canvas.className = pinned
      ? 'crossing pointer-events-none sticky top-(--header) z-40 block transform-gpu'
      : 'crossing pointer-events-none fixed top-(--header) left-0 z-40 block transform-gpu';
    canvas.hidden = true;
    if (pinned) section.prepend(canvas);
    else document.body.append(canvas);
    const press = createPress(canvas);
    if (!press) return;
    ready = prepare(press);
    canvas.style.width = ready.l + 'px';
    canvas.style.height = ready.h + 'px';
    if (pinned) canvas.style.marginBottom = -ready.h + 'px';
  };

  const step = (t: number) => {
    frame = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    const r = section.getBoundingClientRect();
    if (r.top > innerHeight * 2.5 || (r.bottom < -innerHeight && !keepEnd)) {
      if (canvas) canvas.hidden = true;
      eased = null;
      return;
    }
    if (!ready) {
      dispose();
      prepareCanvas();
    }
    if (!ready || !canvas) return;
    const a = startEl.getBoundingClientRect().top - HEADER_HEIGHT,
      b = arrival.getBoundingClientRect().top - HEADER_HEIGHT;
    const k = clamp01(-a / Math.max(1, b - a));
    if (eased === null || Math.abs(k - eased) > 0.6) eased = k;
    const before: number = eased;
    eased += (k - eased) * Math.min(1, dt * (innerWidth <= 900 ? 26 : 9));
    if (Math.abs(k - eased) < 0.0006) eased = k;
    const visible = eased > 0.001 && (keepEnd || eased < 0.999);
    if (visible) ready.draw(eased, Math.abs(eased - before) / dt, t / 1000);
    canvas.hidden = !visible;
    if (eased !== k) wake();
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(step);
  };
  const onResize = () => {
    if (ready && (ready.l !== document.documentElement.clientWidth || Math.abs(ready.h - startEl.getBoundingClientRect().height) > 90))
      dispose();
    wake();
  };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', onResize);
  wake();
  return () => {
    removeEventListener('scroll', wake);
    removeEventListener('resize', onResize);
    cancelAnimationFrame(frame);
    dispose();
  };
}
