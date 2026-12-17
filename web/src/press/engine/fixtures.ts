/* The elements shared by the three machines: rollers, arches, floor and dust. */
import { box, disc, quad } from './geometry';
import type { Stage } from './stage';
import type { Material } from './types';

export const OLIVE = [0.19, 0.24, 0.12],
  DARK = [0.11, 0.14, 0.07],
  ROSE = [0.72, 0.42, 0.5],
  MINT = [0.5, 0.7, 0.4];
export const LED_ROSE = [0.95, 0.66, 0.74],
  LED_MINT = [0.74, 0.9, 0.64];

interface RollerOptions {
  kind?: Material;
  tint?: number[];
  /** 1: brass gear, 2: steel gear */
  gear?: 0 | 1 | 2;
}

export function rollerFactory(stage: Stage, W: number, H: number, wide: number, floor: number, frameTint: number[]) {
  const side = wide / 2;
  return function roller(y: number, z: number, ray: number, opts: RollerOptions = {}) {
    const body: number[] = [],
      hub: number[] = [],
      gear: number[] = [];
    disc(body, 0, wide + W * 0.05, ray, 40);
    stage.add(body, opts.kind ?? 1, [0, y, z], { tint: opts.tint, spin: 1 / ray });
    for (const c of [-1, 1]) {
      disc(hub, c * (side + W * 0.045), W * 0.03, ray * 0.42, 24);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2,
          b: number[] = [];
        disc(b, c * (side + W * 0.064), W * 0.008, ray * 0.07, 8);
        for (let i = 0; i < b.length; i += 8) {
          b[i + 1] += Math.sin(a) * ray * 0.29;
          b[i + 2] += Math.cos(a) * ray * 0.29;
        }
        for (const v of b) hub.push(v);
      }
    }
    stage.add(hub, 6, [0, y, z], { spin: 1 / ray });
    if (opts.gear) {
      disc(gear, side + W * 0.095, W * 0.018, ray * 1.05, 48, 1);
      disc(gear, side + W * 0.11, W * 0.012, ray * 0.3, 16);
      stage.add(gear, opts.gear === 2 ? 1 : 6, [0, y, z], { spin: 1 / ray });
    }
    const frameParts: number[] = [];
    for (const c of [-1, 1]) {
      box(frameParts, c * (side + W * 0.075), y, z, W * 0.022, ray * 1.5, ray * 1.5);
      box(frameParts, c * (side + W * 0.075), (y + floor) / 2, z, W * 0.018, y - floor, ray * 0.7);
      box(frameParts, c * (side + W * 0.075), floor + H * 0.03, z, W * 0.06, H * 0.06, ray * 2);
    }
    stage.add(frameParts, 2, [0, 0, 0], { tint: frameTint });
  };
}

export function arch(stage: Stage, z: number, W: number, wide: number, floor: number, upper: number, H: number, tint: number[]) {
  const b: number[] = [],
    leds: number[] = [];
  for (const c of [-1, 1]) box(b, c * (wide / 2 + W * 0.14), (upper + floor) / 2, z, W * 0.03, upper - floor, H * 0.16);
  box(b, 0, upper, z, wide + W * 0.31, H * 0.08, H * 0.16);
  for (let k = -2; k <= 2; k++) box(leds, k * W * 0.045, upper, z + H * 0.083, W * 0.014, H * 0.018, H * 0.004);
  stage.add(b, 2, [0, 0, 0], { tint: OLIVE });
  stage.add(leds, 4, [0, 0, 0], { tint });
}

export function addFloor(stage: Stage, W: number, H: number, floor: number) {
  const d: number[] = [];
  quad(d, [-W * 9, floor, H * 7], [W * 9, floor, H * 7], [W * 9, floor, -H * 14], [-W * 9, floor, -H * 14], [0, 1, 0]);
  stage.add(d, 3);
}

/** A seeded generator, so that the dust is the same on every visit. */
export function seeded(seed: number) {
  let n = seed;
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
}

export function scatterDust(stage: Stage, W: number, H: number, y0: number, y1: number) {
  const points: number[] = [];
  const random = seeded(11);
  for (let i = 0; i < 220; i++) points.push((random() - 0.5) * W * 2, y0 + random() * (y1 - y0), (random() - 0.7) * H * 3);
  stage.setDust(points);
}
