/* A passage: from the page being read to the next one, through the machine. */
import { addFloor, arch, DARK, LED_MINT, LED_ROSE, MINT, OLIVE, ROSE, rollerFactory, scatterDust } from '../fixtures';
import { box, ribbon, tracker } from '../geometry';
import type { Stage } from '../stage';

/** Returns where the two sheets sit on the web, and where the camera has to arrive. */
export function buildPassage(stage: Stage, W: number, H: number, margin: number) {
  stage.empty();
  const wide = W * (1 + 2 * margin),
    r = H * 0.11,
    edge = H * 0.14,
    f = H * 0.3;
  const y1 = -H / 2 - edge,
    p = y1 - 4 * r - H / 2 - edge,
    floor = p - H * 1.3,
    back = -H * 2.4,
    PI = Math.PI;
  const t = tracker([H * 2.6, 0]);
  t.straight(H / 2, 0);
  const s1 = t.long();
  t.straight(y1, 0);
  /* under the first roller, towards the back, U-turn, back to us, then another drop */
  for (let i = 1; i <= 16; i++) {
    const a = ((i / 16) * PI) / 2;
    t.straight(y1 - Math.sin(a) * r, -r + Math.cos(a) * r);
  }
  t.straight(y1 - r, back);
  for (let i = 1; i <= 24; i++) {
    const a = (i / 24) * PI;
    t.straight(y1 - 2 * r + Math.cos(a) * r, back - Math.sin(a) * r);
  }
  t.straight(y1 - 3 * r, f - r);
  for (let i = 1; i <= 16; i++) {
    const a = ((i / 16) * PI) / 2;
    t.straight(y1 - 4 * r + Math.cos(a) * r, f - r + Math.sin(a) * r);
  }
  t.straight(p + H / 2, f);
  const s2 = t.long();
  t.straight(p - H / 2 - edge, f);
  for (let i = 1; i <= 16; i++) {
    const a = ((i / 16) * PI) / 2;
    t.straight(p - H / 2 - edge - Math.sin(a) * r, f - r + Math.cos(a) * r);
  }
  t.straight(p - H / 2 - edge - r, back);
  stage.add(ribbon(t.c, wide, s1), 0);

  const roller = rollerFactory(stage, W, H, wide, floor, OLIVE);
  roller(y1, -r, r * 0.985, { gear: 1 });
  roller(y1 - 2 * r, back, r * 0.97, { gear: 2 });
  roller(y1 - 4 * r, f - r, r * 0.985, { gear: 1 });
  roller(p - H / 2 - edge, f - r, r * 0.985);
  for (let i = 1; i <= 3; i++) {
    roller(y1 + r * 0.05, -r + ((back + r) * i) / 4, r * 0.5, { gear: i % 2 ? 2 : 0 });
    roller(y1 - 3.55 * r, -r + ((back + r) * i) / 4, r * 0.45);
  }
  for (const [z, t1, t2] of [
    [back * 0.38, ROSE, MINT],
    [back * 0.72, MINT, ROSE],
  ] as const) {
    roller(y1 + r * 2.2, z, r * 0.9, { kind: 5, tint: t1, gear: 1 });
    roller(y1 + r * 3.6, z - r * 0.7, r * 0.55, { kind: 5, tint: t2 });
    arch(stage, z, W, wide, floor, y1 + r * 5.4, H, t1 === ROSE ? LED_ROSE : LED_MINT);
  }
  arch(stage, f - H * 0.55, W, wide, floor, y1 - r * 0.4, H, LED_MINT);
  const long: number[] = [];
  for (const c of [-1, 1])
    for (const y of [y1 - 2 * r, p - H * 0.2]) box(long, c * (wide / 2 + W * 0.12), y, back / 2, W * 0.02, H * 0.06, -back);
  stage.add(long, 2, [0, 0, 0], { tint: DARK });
  const tubes: number[] = [];
  for (const [y, z] of [
    [y1 + H * 0.9, back * 0.3],
    [p + H * 0.55, back * 0.25 + f],
    [y1 + H * 0.9, back * 0.85],
  ])
    box(tubes, 0, y, z, wide * 0.8, H * 0.02, H * 0.05);
  stage.add(tubes, 4, [0, 0, 0], { tint: [1, 0.95, 0.93] });
  addFloor(stage, W, H, floor);
  scatterDust(stage, W, H, p, H * 0.6);
  stage.size = { ...stage.size, H, wide };
  return { s1, s2, y: p, z: f };
}
