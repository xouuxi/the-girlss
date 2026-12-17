/* The delivery end of the press: cut, fold, stack. */
import { addFloor, arch, DARK, LED_ROSE, MINT, OLIVE, ROSE, rollerFactory, scatterDust } from '../fixtures';
import { box, disc, ribbon, tracker } from '../geometry';
import type { Stage } from '../stage';
import type { Part } from '../types';

/** number of strips of the sheet that folds */
const ROWS = 48;

export function buildDelivery(stage: Stage, W: number, H: number, margin: number) {
  stage.empty();
  const wide = W * (1 + 2 * margin),
    r = H * 0.11,
    edge = H * 0.14,
    floor = -H * 2,
    beltY = -H * 1.05,
    beltZ = H * 0.25;
  /* the web coming from above stops at the cut */
  const t = tracker([H * 2.8, -H * 0.9]);
  t.straight(H * 1.35, 0);
  t.straight(H / 2, 0);
  stage.add(ribbon(t.c, wide, t.long()), 0, [0, 0, 0], { still: true });
  const sheet = stage.add(
    Array.from({ length: ROWS * 6 * 8 }, () => 0),
    0,
    [0, 0, 0],
    { still: true, loose: true },
  );
  const roller = rollerFactory(stage, W, H, wide, floor, OLIVE);
  /* the knife cylinder, then the folding rollers */
  roller(H / 2 + edge + r * 1.1, -r * 1.3, r, { gear: 1 });
  roller(H / 2 + edge + r * 1.1, r * 1.5, r * 0.8, { kind: 6, gear: 2 });
  const blades: number[] = [];
  disc(blades, 0, wide * 1.01, r * 1.04, 48, 1);
  stage.add(blades, 1, [0, H / 2 + edge + r * 3.4, -r * 1.3], { spin: 1 / r });
  roller(-H / 2 - edge * 1.6, -r * 2.2, r * 0.7, { kind: 5, tint: ROSE, gear: 1 });
  roller(-H / 2 - edge * 1.6, -r * 4.4, r * 0.7, { kind: 5, tint: MINT });
  arch(stage, -H * 0.75, W, wide, floor, H * 1.1, H, LED_ROSE);
  /* the delivery belt and the copies already folded */
  const belt: number[] = [],
    feet: number[] = [];
  box(belt, 0, beltY - H * 0.07, -H * 0.9, wide * 1.12, H * 0.1, H * 3.2);
  for (const c of [-1, 1])
    for (const z of [H * 0.6, -H * 0.9, -H * 2.3]) box(feet, c * wide * 0.53, (beltY + floor) / 2, z, W * 0.025, beltY - floor, H * 0.08);
  stage.add(belt, 2, [0, 0, 0], { tint: DARK });
  stage.add(feet, 2, [0, 0, 0], { tint: OLIVE });
  for (let i = 1; i <= 8; i++) roller(beltY - H * 0.14, H * 0.65 - i * H * 0.38, r * 0.42);
  for (let i = 1; i <= 3; i++) {
    const z = beltZ - i * H * 0.66,
      y = beltY + H * 0.012 * (4 - i),
      d: number[] = [],
      stackSide: number[] = [];
    const v = (x: number, dz: number, u: number, w: number) => [x, y, z + dz, 0, 1, 0, u, w];
    const x = wide / 2,
      h = H / 4;
    d.push(...v(-x, -h, 0, 0), ...v(-x, h, 0, H / 2), ...v(x, h, 1, H / 2), ...v(-x, -h, 0, 0), ...v(x, h, 1, H / 2), ...v(x, -h, 1, 0));
    stage.add(d, 0, [0, 0, 0], { still: true });
    box(stackSide, 0, (y + beltY) / 2 - H * 0.002, z, wide * 0.998, y - beltY - H * 0.006, (H / 2) * 0.996);
    stage.add(stackSide, 4, [0, 0, 0], { tint: [0.55, 0.47, 0.49] });
  }
  addFloor(stage, W, H, floor);
  scatterDust(stage, W, H, beltY, H);
  stage.size = { H, wide, beltY, beltZ };
  return { y: beltY, z: beltZ, sheet };
}

const ramp = (a: number, b: number, k: number) => {
  const t = Math.max(0, Math.min(1, (k - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** k from 0 to 1: the sheet comes loose, its lower half folds behind, it lies down on the belt. */
export function foldSheet(stage: Stage, sheet: Part, k: number) {
  const { gl } = stage;
  const { H, wide, beltY, beltZ } = stage.size;
  const drop = ramp(0.1, 0.28, k),
    bend = ramp(0.28, 0.56, k) * Math.PI * 0.994,
    lay = ramp(0.54, 0.9, k),
    a = (lay * Math.PI) / 2;
  const middle = ((H / 4) * bend) / Math.PI; // the centre of the visible part moves up while folding
  const goal = [beltY + H * 0.05, beltZ];
  const cy = (-drop * H * 0.12 + (H / 4) * (bend / Math.PI)) * (1 - lay) + goal[0] * lay;
  const cz = goal[1] * lay;
  const point = (v: number, u: number) => {
    let y = H / 2 - v * H,
      z = 0; // sheet coordinates, before laying it down
    if (y < 0) {
      z = Math.sin(bend) * y - H * 0.004 * bend;
      y = Math.cos(bend) * y;
    }
    const ly = y - middle;
    return [(u - 0.5) * wide, cy + ly * Math.cos(a) + z * Math.sin(a), cz - ly * Math.sin(a) + z * Math.cos(a)];
  };
  const d: number[] = [];
  for (let i = 0; i < ROWS; i++) {
    const v0 = i / ROWS,
      v1 = (i + 1) / ROWS;
    const q = [
      [v0, 0],
      [v1, 0],
      [v1, 1],
      [v0, 0],
      [v1, 1],
      [v0, 1],
    ];
    const [A, B, C] = [point(v0, 0), point(v1, 0), point(v1, 1)];
    const e1 = B.map((x, j) => x - A[j]),
      e2 = C.map((x, j) => x - A[j]);
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const l = Math.hypot(...n) || 1;
    for (const [v, u] of q) d.push(...point(v, u), n[0] / l, n[1] / l, n[2] / l, u, v * H);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, sheet.mesh.buffer);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(d));
}
