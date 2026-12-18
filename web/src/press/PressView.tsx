import * as Dialog from '@radix-ui/react-dialog';
import { useCallback, useEffect, useRef, useState } from 'react';
import { HEADER_HEIGHT } from '@/config/layout';
import { cx } from '@/lib/cx';
import { lvh, scrollToElement } from '@/lib/dom';
import { useGirlss } from '@/store/useGirlss';
import { createPress, keys, path } from './engine';
import { forPhoto, plate } from './photo';

/* "Press view": take over the machine by hand. */
const PAGES: [string, () => Element | null][] = [
  ['the front page', () => document.querySelector('[data-name="cover"]')],
  ['the contents', () => document.querySelector('[data-name="contents"]')],
  ['Greenwashing', () => document.querySelector('[data-name="fashion looks good"]')],
  ['H&M', () => document.querySelectorAll('.sheet.arrival')[0] ?? document.querySelector('[data-name="who is H&M?"]')],
  ['the data', () => document.querySelectorAll('.sheet.arrival')[1] ?? document.querySelector('[data-name="the Higg Index"]')],
  ['Shop smarter', () => document.querySelector('[data-name="shop smarter"]')],
];

/** The machine loaded with the site pages, as they are on screen. */
function Machine() {
  const setView = useGirlss(e => e.setView);
  const box = useRef<HTMLDivElement | null>(null);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [n, setN] = useState(0);
  const drive = useRef({ travel: 0, speed: 1800, grabbed: null as number | null });

  useEffect(() => {
    if (!canvas) return;
    const press = createPress(canvas);
    if (!press) return setView(false);
    const elements = PAGES.map(p => p[1]()!);
    const l = document.documentElement.clientWidth,
      h = lvh() - HEADER_HEIGHT,
      margin = 0.06;
    const dpr = Math.min(devicePixelRatio, 1.5, press.max / (h * elements.length), press.max / (l * 1.14));
    press.build(l, h, margin);
    const { canvas: image, period } = forPhoto(() => plate(elements, l, h, dpr, margin, 0));
    press.print(image, period);
    const images = keys(l, h),
      w = canvas.clientWidth,
      tall = canvas.clientHeight,
      ratio = w / tall;
    press.resize(w, tall, Math.min(devicePixelRatio, 1.5));

    let frame = 0,
      last = performance.now(),
      seen = -1;
    const pas = (t: number) => {
      frame = requestAnimationFrame(pas);
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016),
        j = drive.current;
      last = t;
      if (j.grabbed === null) {
        j.travel -= j.speed * dt;
        j.speed += (260 - j.speed) * Math.min(1, dt * 1.6);
      }
      const cam = path(images, 0.64),
        pullBack = Math.max(1, (l / h / ratio) * 1.04);
      cam.eye = cam.eye.map((v, i) => cam.target[i] + (v - cam.target[i]) * pullBack);
      press.draw({ cam, travel: j.travel, speed: j.speed, flat: 0, time: t / 1000 });
      const i = Math.floor(((((h * 0.5 + j.travel) % period) + period) % period) / h);
      if (i !== seen) setN((seen = i));
    };
    frame = requestAnimationFrame(pas);

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      drive.current.speed = Math.max(-5000, Math.min(5000, drive.current.speed + e.deltaY * 4));
    };
    const el = box.current!;
    el.addEventListener('wheel', onWheel, { passive: false });
    const close = () => setView(false);
    addEventListener('resize', close);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('wheel', onWheel);
      removeEventListener('resize', close);
      press.release();
    };
  }, [canvas, setView]);

  const drop = () => {
    drive.current.grabbed = null;
  };
  const buttonClass = 'eyebrow border border-current px-4 py-2.5 hover:bg-rose hover:text-ink';
  return (
    <Dialog.Content ref={box} aria-describedby={undefined} className="vue fixed inset-0 z-[100] touch-none bg-[#10150b] text-rose">
      <canvas
        ref={useCallback((c: HTMLCanvasElement | null) => setCanvas(c), [])}
        className="block size-full cursor-grab active:cursor-grabbing"
        onPointerDown={e => {
          drive.current.grabbed = e.clientY;
          drive.current.speed = 0;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e => {
          const j = drive.current;
          if (j.grabbed === null) return;
          const d = ((e.clientY - j.grabbed) / innerHeight) * 1400;
          j.grabbed = e.clientY;
          j.travel -= d;
          j.speed = d * 40;
        }}
        onPointerUp={drop}
        onPointerCancel={drop}
      />
      <Dialog.Title className="eyebrow pointer-events-none absolute top-[calc(var(--gutter)+env(safe-area-inset-top,0px))] left-(--gutter) leading-[1.8]">
        Press view
        <br />
        Drag or scroll to run the press.
      </Dialog.Title>
      <Dialog.Close className={cx(buttonClass, 'absolute top-[calc(var(--gutter)+env(safe-area-inset-top,0px))] right-(--gutter)')}>
        Close
      </Dialog.Close>
      <button
        type="button"
        className="eyebrow absolute bottom-[calc(var(--gutter)+env(safe-area-inset-bottom,0px)+64px)] left-1/2 -translate-x-1/2 border border-current bg-rose px-4 py-2.5 whitespace-nowrap text-ink"
        onClick={() => {
          const but = PAGES[n][1]();
          setView(false);
          if (but) setTimeout(() => scrollToElement(but), 0);
        }}
      >
        Read {PAGES[n][0]} ↗︎
      </button>
    </Dialog.Content>
  );
}

export function PressView() {
  const { view, setView, printing } = useGirlss();
  return (
    <Dialog.Root open={view} onOpenChange={setView}>
      <Dialog.Trigger
        className={cx(
          'eyebrow fixed bottom-3.5 left-(--gutter) z-55 border border-rose bg-ink px-4 py-2.5 text-rose motion-reduce:hidden mobile:right-3 mobile:bottom-[calc(env(safe-area-inset-bottom,0px)+76px)] mobile:left-auto mobile:px-3 mobile:py-2 mobile:text-[10px]',
          printing && 'invisible',
        )}
      >
        Press view
      </Dialog.Trigger>
      <Dialog.Portal>
        <Machine />
      </Dialog.Portal>
    </Dialog.Root>
  );
}
