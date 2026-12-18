import { useEffect, useRef, type ReactNode } from 'react';
import { clamp01, smooth } from '@/lib/math';
import { follow, measures } from './crossing';
import { FOV, path, type CameraKey } from './engine';
import { forPhoto, plate } from './photo';
import { Sheet } from './Sheet';

/* In the middle of the story: the paper web comes back, driven by scrolling. */
const DEG = Math.PI / 180;

interface Screen {
  page: number;
  kicker: string;
  content: ReactNode;
}

/** From one page to the next through the machine. "side": the flank we pass along. */
export function Passage({ exit, arrival, side }: { exit: Screen; arrival: Screen; side: number }) {
  const section = useRef<HTMLElement>(null),
    a = useRef<HTMLDivElement>(null),
    b = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      follow(
        section.current!,
        a.current!,
        b.current!,
        press => {
          const { l, h, dpr } = measures(press, a.current!),
            margin = 0.06,
            gap = Math.round(h * 0.12);
          press.resize(l, h, dpr);
          const station = press.passage(l, h, margin);
          const { canvas, period } = forPhoto(() => plate([a.current!, b.current!], l, h, dpr, margin, gap));
          press.print(canvas, period);
          const c = h / 2 / Math.tan(FOV / 2),
            L = l * Math.min(1, l / h + 0.2),
            { y, z } = station;
          const keys: CameraKey[] = [
            { at: 0, eye: [0, 0, c], target: [0, 0, 0], fov: FOV, roll: 0 },
            { at: 0.24, eye: [side * L * 0.72, h * 0.42, c * 1.05], target: [0, -h * 0.4, -h * 0.35], fov: 42 * DEG, roll: side * 0.05 },
            { at: 0.5, eye: [side * L * 1.02, y * 0.35, h * 1.2], target: [0, y * 0.5, -h * 1.05], fov: 46 * DEG, roll: side * 0.02 },
            { at: 0.78, eye: [side * l * 0.24, y + h * 0.3, z + c * 1.14], target: [0, y + h * 0.03, z], fov: 33 * DEG, roll: 0 },
            { at: 1, eye: [0, y, z + c], target: [0, y, z], fov: FOV, roll: 0 },
          ];
          /* the web advances so that the next sheet lands exactly on arrival */
          const but = ((((h + gap - (station.s2 - station.s1)) % period) + period) % period) - period * 2;
          return {
            press,
            l,
            h,
            draw(k, pace, time) {
              const flat = Math.max(smooth(clamp01(1 - k / 0.14)), smooth(clamp01((k - 0.82) / 0.18)));
              const slope = Math.abs(but) * 6 * k * (1 - k);
              press.draw({ cam: path(keys, k), travel: but * smooth(k), speed: slope * pace * (1 - flat), flat, time });
            },
          };
        },
        false,
        innerWidth <= 900,
      ),
    [side],
  );

  return (
    <section ref={section} className="passage">
      <Sheet ref={a} page={exit.page} kicker={exit.kicker}>
        {exit.content}
      </Sheet>
      <div className="h-[170svh] bg-paper" />
      <Sheet ref={b} page={arrival.page} kicker={arrival.kicker} arrival>
        {arrival.content}
      </Sheet>
    </section>
  );
}
