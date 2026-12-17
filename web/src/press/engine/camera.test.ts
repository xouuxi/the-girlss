import { describe, expect, it } from 'vitest';
import { FOV, keys, path, viewMatrix } from './camera';

const W = 1440,
  H = 752;

describe('opening camera', () => {
  const route = keys(W, H);

  it('goes through its key positions in order', () => {
    expect(route.every((key, i) => i === 0 || key.at > route[i - 1].at)).toBe(true);
    for (const key of route) expect(path(route, key.at).eye[2]).toBeCloseTo(key.eye[2]);
  });

  it('ends facing the page, one unit of paper for one pixel', () => {
    const last = path(route, 1);
    expect(last.fov).toBeCloseTo(FOV);
    const m = viewMatrix(last, W / H, H * 0.04, H * 40);
    // the top right corner of the page lands on the top right corner of the screen
    const project = (row: number) => m[row] * (W / 2) + m[row + 4] * (H / 2) + m[row + 12];
    expect(project(0) / project(3)).toBeCloseTo(1);
    expect(project(1) / project(3)).toBeCloseTo(1);
  });
});
