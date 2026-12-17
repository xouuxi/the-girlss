/* The machine of the opening screen, built around a W × H page. */
import { DARK, LED_MINT, LED_ROSE, MINT, OLIVE, ROSE, rollerFactory, seeded } from '../fixtures';
import { box, disc, quad } from '../geometry';
import type { Stage } from '../stage';

export function buildOpening(stage: Stage, W: number, H: number, margin: number) {
  stage.empty();
  const wide = W * (1 + 2 * margin),
    r = H * 0.11,
    floor = -H * 1.75;
  const upper = H / 2 + H * 0.14,
    bridge = upper + r,
    G = H * 3.4,
    lower = -H / 2 - H * 0.34;
  stage.size = { ...stage.size, H, wide };

  /* the paper web: goes down to the back, runs along the bridge, over the roller, falls facing us */
  const track: number[][] = [],
    arc = (n: number, cy: number, cz: number, a0: number, a1: number) => {
      for (let i = 1; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n;
        track.push([cy + Math.sin(a) * r, cz + Math.cos(a) * r, Math.sin(a), Math.cos(a)]);
      }
    };
  const straight = (n: number, y0: number, z0: number, y1: number, z1: number, ny: number, nz: number) => {
    for (let i = 1; i <= n; i++) track.push([y0 + ((y1 - y0) * i) / n, z0 + ((z1 - z0) * i) / n, ny, nz]);
  };
  const back = -G - r;
  track.push([bridge + r + H * 2.6, back - r, 0, 1]);
  straight(8, bridge + r + H * 2.6, back - r, bridge + r, back - r, 0, 1);
  /* quarter turn at the back: from vertical to horizontal */
  for (let i = 1; i <= 14; i++) {
    const a = ((i / 14) * Math.PI) / 2;
    track.push([bridge + r - Math.sin(a) * r, back - r + (1 - Math.cos(a)) * r, Math.sin(a), Math.cos(a)]);
  }
  straight(60, bridge, back, bridge, -r, 1, 0);
  arc(18, upper, -r, Math.PI / 2, 0);
  const beforeFace = measureLength();
  straight(50, upper, 0, lower, 0, 0, 1);
  arc(18, lower, -r, 0, -Math.PI / 2);
  straight(20, lower - r, -r, lower - r, -H * 1.6, -1, 0);
  function measureLength() {
    let s = 0;
    for (let i = 1; i < track.length; i++) s += Math.hypot(track[i][0] - track[i - 1][0], track[i][1] - track[i - 1][1]);
    return s;
  }
  const top = beforeFace + (upper - H / 2); // web length up to the top edge of the screen
  const d: number[] = [];
  let s = 0;
  for (let i = 1; i < track.length; i++) {
    const [a, b] = [track[i - 1], track[i]],
      s0 = s;
    s += Math.hypot(b[0] - a[0], b[1] - a[1]);
    const v = (p: number[], u: number, long: number) => [u ? wide / 2 : -wide / 2, p[0], p[1], 0, p[2], p[3], u, long - top];
    d.push(...v(a, 0, s0), ...v(b, 0, s), ...v(b, 1, s), ...v(a, 0, s0), ...v(b, 1, s), ...v(a, 1, s0));
  }
  stage.add(d, 0);

  const side = wide / 2;
  const roller = rollerFactory(stage, W, H, wide, floor, OLIVE);
  roller(upper, -r, r * 0.985, { gear: 1 });
  roller(lower, -r, r * 0.985, { gear: 1 });
  roller(bridge + r, back + 0.001, r * 0.98);
  for (let i = 1; i <= 5; i++) roller(bridge - r * 0.56, -r - ((G - r) * i) / 6, r * 0.55, { gear: i % 2 ? 2 : 0 });
  /* inking trains: pink and green rubber, on both sides of the web */
  for (const [z, t1, t2] of [
    [-G * 0.42, ROSE, MINT],
    [-G * 0.72, MINT, ROSE],
  ] as const) {
    roller(bridge + r * 2.3, z, r * 0.9, { kind: 5, tint: t1, gear: 1 });
    roller(bridge + r * 3.75, z - r * 0.7, r * 0.55, { kind: 5, tint: t2 });
    roller(bridge + r * 4.6, z + r * 0.15, r * 0.42, { gear: 2 });
    const arch: number[] = [];
    for (const c of [-1, 1])
      box(arch, c * (side + W * 0.13), (bridge + r * 5.6 + floor) / 2, z, W * 0.03, bridge + r * 5.6 - floor, H * 0.16);
    box(arch, 0, bridge + r * 5.8, z, wide + W * 0.29, H * 0.09, H * 0.16);
    box(arch, 0, bridge + r * 5.25, z + r * 0.15, wide + W * 0.1, H * 0.035, H * 0.07);
    stage.add(arch, 2, [0, 0, 0], { tint: OLIVE });
    const led: number[] = [];
    for (let k = -2; k <= 2; k++) box(led, k * W * 0.045, bridge + r * 5.8, z + H * 0.083, W * 0.014, H * 0.018, H * 0.004);
    stage.add(led, 4, [0, 0, 0], { tint: z > -G * 0.5 ? LED_MINT : LED_ROSE });
  }
  /* side beams, crossbars and guard rails */
  const long: number[] = [];
  for (const c of [-1, 1]) {
    box(long, c * (side + W * 0.1), bridge - r * 1.7, -G / 2, W * 0.02, H * 0.09, G);
    box(long, c * (side + W * 0.1), floor + H * 0.5, -G / 2, W * 0.014, H * 0.05, G);
    for (let i = 0; i <= 12; i++) box(long, c * (side + W * 0.17), bridge - H * 0.1, (-G * i) / 12, W * 0.006, H * 0.34, W * 0.006);
    box(long, c * (side + W * 0.17), bridge + H * 0.07, -G / 2, W * 0.008, H * 0.012, G);
  }
  for (let i = 0; i <= 4; i++) box(long, 0, floor + H * 0.2, (-G * i) / 4, wide + W * 0.2, H * 0.05, H * 0.06);
  stage.add(long, 2, [0, 0, 0], { tint: DARK });
  /* hanging lamps */
  const tubes: number[] = [],
    hoods: number[] = [];
  for (let i = 0; i < 4; i++) {
    const z = -G * (0.12 + i * 0.27),
      y = bridge + H * 1.25;
    box(tubes, 0, y, z, wide * 0.86, H * 0.022, H * 0.05);
    box(hoods, 0, y + H * 0.038, z, wide * 0.9, H * 0.05, H * 0.11);
    for (const c of [-1, 1]) box(hoods, c * wide * 0.36, y + H * 0.9, z, W * 0.004, H * 1.7, W * 0.004);
  }
  stage.add(tubes, 4, [0, 0, 0], { tint: [1, 0.95, 0.93] });
  stage.add(hoods, 2, [0, 0, 0], { tint: DARK });
  /* the stack of copies and the reels on the floor */
  const stacks: number[] = [];
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 9 - k * 2; i++)
      box(
        stacks,
        -(side + W * 0.42) + (k % 2) * W * 0.012,
        floor + H * 0.02 + i * H * 0.03,
        -H * (0.5 + k * 0.75),
        W * 0.24,
        H * 0.022,
        H * 0.5,
      );
  stage.add(stacks, 4, [0, 0, 0], { tint: [0.34, 0.29, 0.29] });
  for (let k = 0; k < 2; k++) {
    const reel: number[] = [],
      axle: number[] = [];
    disc(reel, 0, W * 0.3, H * 0.3, 40);
    stage.add(reel, 4, [side + W * 0.45, floor + H * 0.3, -H * (0.7 + k * 0.9)], { tint: [0.3, 0.25, 0.26] });
    disc(axle, 0, W * 0.32, H * 0.07, 16);
    stage.add(axle, 6, [side + W * 0.45, floor + H * 0.3, -H * (0.7 + k * 0.9)]);
  }
  const ground: number[] = [];
  quad(ground, [-W * 9, floor, H * 6], [W * 9, floor, H * 6], [W * 9, floor, -H * 12], [-W * 9, floor, -H * 12], [0, 1, 0]);
  stage.add(ground, 3);
  const grains: number[] = [];
  const random = seeded(7);
  for (let i = 0; i < 260; i++) grains.push((random() - 0.5) * wide * 1.8, bridge + random() * H * 1.1, -random() * G);
  stage.setDust(grains);
}
