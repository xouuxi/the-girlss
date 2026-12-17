/* Camera moves and projection: pure maths, no WebGL. */
import type { Camera, CameraKey } from './types';

const spline = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/* the camera glides through a series of positions */
export function path(route: CameraKey[], t: number): Camera {
  let n = route.findIndex((_, i) => i < route.length - 1 && t <= route[i + 1].at);
  if (n < 0) n = route.length - 2;
  const [a, b, c, d] = [route[Math.max(0, n - 1)], route[n], route[n + 1], route[Math.min(route.length - 1, n + 2)]];
  const k = Math.max(0, Math.min(1, (t - b.at) / (c.at - b.at)));
  const vec = (name: 'eye' | 'target') => [0, 1, 2].map(i => spline(a[name][i], b[name][i], c[name][i], d[name][i], k));
  return {
    eye: vec('eye'),
    target: vec('target'),
    fov: spline(a.fov, b.fov, c.fov, d.fov, k),
    roll: spline(a.roll, b.roll, c.roll, d.roll, k),
  };
}

export function viewMatrix(cam: Camera, ratio: number, near: number, far: number) {
  const f = 1 / Math.tan(cam.fov / 2),
    [ex, ey, ez] = cam.eye;
  let z = [ex - cam.target[0], ey - cam.target[1], ez - cam.target[2]];
  const normalize = (v: number[]) => {
    const l = Math.hypot(...v) || 1;
    return v.map(q => q / l);
  };
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  z = normalize(z);
  const x = normalize(cross([Math.sin(cam.roll), Math.cos(cam.roll), 0], z)),
    y = cross(z, x);
  const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const t = [-dot(x, cam.eye), -dot(y, cam.eye), -dot(z, cam.eye)];
  const A = (far + near) / (near - far),
    B = (2 * far * near) / (near - far),
    lines = [x, y, z];
  const m: number[] = [];
  for (let col = 0; col < 4; col++) {
    const v = col < 3 ? lines.map(l => l[col]) : t;
    m.push((f / ratio) * v[0], f * v[1], A * v[2] + (col === 3 ? B : 0), -v[2]);
  }
  return new Float32Array(m);
}

/* camera positions around a W × H page seen head-on with the FOV angle */
export const FOV = (30 * Math.PI) / 180;
export function keys(W: number, H: number): CameraKey[] {
  const c = H / 2 / Math.tan(FOV / 2),
    bridge = H * 0.75,
    G = H * 3.4,
    l = Math.max(W, H * 0.9),
    deg = Math.PI / 180;
  return [
    { at: 0, eye: [W * 0.16, bridge + H * 0.1, -G * 0.1], target: [-W * 0.06, bridge + H * 0.08, -G * 0.8], fov: 58 * deg, roll: -0.11 },
    { at: 0.24, eye: [W * 0.34, bridge + H * 0.42, -G * 0.02], target: [-W * 0.08, bridge, -G * 0.55], fov: 52 * deg, roll: -0.03 },
    { at: 0.5, eye: [-l * 0.82, bridge + H * 0.72, H * 1.75], target: [0, H * 0.34, -G * 0.2], fov: 42 * deg, roll: 0.05 },
    { at: 0.8, eye: [-l * 0.2, H * 0.28, c * 1.2], target: [0, H * 0.04, 0], fov: 32 * deg, roll: 0.008 },
    { at: 1, eye: [0, 0, c], target: [0, 0, 0], fov: FOV, roll: 0 },
  ];
}
