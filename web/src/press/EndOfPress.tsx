import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HEADER_HEIGHT } from '@/config/layout';
import { cx } from '@/lib/cx';
import { clamp01, smooth } from '@/lib/math';
import { follow, measures } from './crossing';
import { FOV, path, type CameraKey } from './engine';
import { forPhoto, plate } from './photo';
import { Sheet, SheetTitle } from './Sheet';

const DEG = Math.PI / 180;

/** The end: the last page is cut, folded and stacked. */
export function EndOfPress() {
  const section = useRef<HTMLElement>(null),
    a = useRef<HTMLDivElement>(null),
    stop = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const watch = () => setArrived(stop.current!.getBoundingClientRect().top - HEADER_HEIGHT < innerHeight * 0.12);
    addEventListener('scroll', watch, { passive: true });
    const cleanup = follow(
      section.current!,
      a.current!,
      stop.current!,
      press => {
        const { l, h, dpr } = measures(press, a.current!),
          margin = 0.06;
        press.resize(l, h, dpr);
        const belt = press.end(l, h, margin);
        const { canvas, period } = forPhoto(() => plate([a.current!], l, h, dpr, margin, 0));
        press.print(canvas, period);
        const c = h / 2 / Math.tan(FOV / 2),
          d = h * 2.35;
        const keys: CameraKey[] = [
          { at: 0, eye: [0, 0, c], target: [0, 0, 0], fov: FOV, roll: 0 },
          { at: 0.24, eye: [l * 0.55, h * 0.3, c * 1.25], target: [0, h * 0.08, 0], fov: 40 * DEG, roll: 0.04 },
          { at: 0.55, eye: [-l * 0.48, h * 0.12, c * 1.2], target: [0, -h * 0.12, 0], fov: 38 * DEG, roll: -0.02 },
          { at: 1, eye: [0, belt.y + d * 0.96, belt.z + d * 0.26], target: [0, belt.y, belt.z - h * 0.1], fov: 34 * DEG, roll: 0 },
        ];
        return {
          press,
          l,
          h,
          draw(k, _pace, time) {
            press.fold(k);
            press.draw({ cam: path(keys, k), travel: -k * h * 1.5, speed: 0, flat: smooth(clamp01(1 - k / 0.12)), time });
          },
        };
      },
      true,
    );
    return () => {
      removeEventListener('scroll', watch);
      cleanup();
    };
  }, []);

  return (
    <section ref={section} className="passage">
      <Sheet ref={a} page={8} kicker="Last page">
        <SheetTitle t="Look closer." />
        <div className="grid min-h-0 flex-1 grid-cols-2 gap-10 pt-[22px] mobile:grid-cols-1 mobile:grid-rows-[1.2fr_1fr] mobile:gap-3.5">
          <p className="text-[clamp(18px,2vw,34px)] leading-[1.4]">
            Fashion doesn’t have to be perfect. But the information behind it should be clear.
          </p>
          <p className="eyebrow text-right text-xs leading-[22px]">
            Axelle Hertig · Aminatou Diallo · Neus Gumbau
            <br />
            TIP school project · H&M and the Greenwashing
          </p>
        </div>
      </Sheet>
      <div className="h-[170svh] bg-[#10150b]" />
      <div ref={stop} className="h-[calc(100svh-var(--header))] bg-[#10150b]" />
      {createPortal(
        /* the closing word appears once the copy has landed */
        <div
          className={cx(
            'last-word pointer-events-none fixed inset-x-0 top-(--header) z-45 bg-linear-to-b from-[#10150b] from-45% to-transparent pt-[22px] pb-[50px] text-center text-rose transition-[opacity,translate,visibility] duration-700',
            arrived ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-5 opacity-0',
          )}
        >
          <p className="eyebrow">Press stopped</p>
          <h2 className="mt-1.5 mb-3.5 text-[clamp(40px,5.4vw,92px)] leading-[.92]">
            End of the <em>run.</em>
          </h2>
          <button
            type="button"
            className={cx('eyebrow border border-current px-4 py-2.5', arrived && 'pointer-events-auto')}
            onClick={() => {
              history.scrollRestoration = 'manual';
              scrollTo({ top: 0, behavior: 'instant' });
              location.reload();
            }}
          >
            Print it again ↑︎
          </button>
        </div>,
        document.body,
      )}
    </section>
  );
}
