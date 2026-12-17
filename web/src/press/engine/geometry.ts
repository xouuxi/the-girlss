/* Vertex data: each vertex is position (3), normal (3), texture coordinates (2). Pure functions. */
export const quad = (d: number[], a: number[], b: number[], c: number[], e: number[], n: number[]) => {
  for (const p of [a, b, c, a, c, e]) d.push(...p, ...n, 0, 0);
};
export function box(d: number[], cx: number, cy: number, cz: number, sx: number, sy: number, sz: number) {
  const x = [cx - sx / 2, cx + sx / 2],
    y = [cy - sy / 2, cy + sy / 2],
    z = [cz - sz / 2, cz + sz / 2];
  quad(d, [x[0], y[0], z[1]], [x[1], y[0], z[1]], [x[1], y[1], z[1]], [x[0], y[1], z[1]], [0, 0, 1]);
  quad(d, [x[1], y[0], z[0]], [x[0], y[0], z[0]], [x[0], y[1], z[0]], [x[1], y[1], z[0]], [0, 0, -1]);
  quad(d, [x[1], y[0], z[1]], [x[1], y[0], z[0]], [x[1], y[1], z[0]], [x[1], y[1], z[1]], [1, 0, 0]);
  quad(d, [x[0], y[0], z[0]], [x[0], y[0], z[1]], [x[0], y[1], z[1]], [x[0], y[1], z[0]], [-1, 0, 0]);
  quad(d, [x[0], y[1], z[1]], [x[1], y[1], z[1]], [x[1], y[1], z[0]], [x[0], y[1], z[0]], [0, 1, 0]);
  quad(d, [x[0], y[0], z[0]], [x[1], y[0], z[0]], [x[1], y[0], z[1]], [x[0], y[0], z[1]], [0, -1, 0]);
}
/* a thick disc around the X axis; with teeth, it is a gear wheel */
export function disc(d: number[], x: number, long: number, radius: number, sides: number, teeth = 0) {
  const r = (i: number) => (teeth && Math.floor(i / 2) % 2 ? radius * 1.14 : radius);
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2,
      b = ((i + 1) / sides) * Math.PI * 2,
      ra = r(i),
      rb = teeth ? r(i) : radius;
    const p = (ang: number, ray: number, px: number) => [px, Math.sin(ang) * ray, Math.cos(ang) * ray];
    const x0 = x - long / 2,
      x1 = x + long / 2;
    const na = [0, Math.sin(a), Math.cos(a)],
      nb = [0, Math.sin(b), Math.cos(b)];
    for (const [pos, nor] of [
      [p(a, ra, x0), na],
      [p(a, ra, x1), na],
      [p(b, rb, x1), nb],
      [p(a, ra, x0), na],
      [p(b, rb, x1), nb],
      [p(b, rb, x0), nb],
    ])
      d.push(...pos, ...nor, 0, 0);
    for (const [px, s] of [
      [x0, -1],
      [x1, 1],
    ])
      for (const q of [[px, 0, 0], p(a, ra, px), p(b, rb, px)]) d.push(...q, s, 0, 0, 0, 0);
    if (teeth && r(i) !== r((i + 1) % sides)) {
      const h = r((i + 1) % sides),
        n = [0, Math.cos(b), -Math.sin(b)];
      quad(d, p(b, rb, x0), p(b, rb, x1), p(b, h, x1), p(b, h, x0), n);
    }
  }
}

/** A paper ribbon along [y, z] points; v = length travelled since "origin". */
export function ribbon(track: number[][], wide: number, origin: number) {
  const d: number[] = [];
  let s = 0;
  for (let i = 1; i < track.length; i++) {
    const [a, b] = [track[i - 1], track[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-6) continue;
    const n = [0, (b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    const v = (p: number[], u: number, long: number) => [u ? wide / 2 : -wide / 2, p[0], p[1], ...n, u, long - origin];
    d.push(...v(a, 0, s), ...v(b, 0, s + l), ...v(b, 1, s + l), ...v(a, 0, s), ...v(b, 1, s + l), ...v(a, 1, s));
    s += l;
  }
  return d;
}

/** Draws a path of [y, z] points, keeping its length. */
export function tracker(start: number[]) {
  const c = [start];
  let s = 0;
  const push = (y: number, z: number) => {
    const d = c[c.length - 1];
    s += Math.hypot(y - d[0], z - d[1]);
    c.push([y, z]);
  };
  return {
    c,
    long: () => s,
    straight(y: number, z: number) {
      const [y0, z0] = c[c.length - 1];
      for (let i = 1; i <= 30; i++) push(y0 + ((y - y0) * i) / 30, z0 + ((z - z0) * i) / 30);
    },
    arc(cy: number, cz: number, r: number, a0: number, a1: number) {
      for (let i = 1; i <= 18; i++) {
        const a = a0 + ((a1 - a0) * i) / 18;
        push(cy + Math.sin(a) * r, cz + Math.cos(a) * r);
      }
    },
  };
}
