import { describe, expect, it } from 'vitest';
import { box, ribbon, tracker } from './geometry';

/** floats per vertex: position, normal, texture coordinates */
const STRIDE = 8;

describe('geometry', () => {
  it('builds a box from 12 triangles', () => {
    const data: number[] = [];
    box(data, 0, 0, 0, 1, 2, 3);
    expect(data).toHaveLength(36 * STRIDE);
  });

  it('measures the length of a paper path', () => {
    const track = tracker([10, 0]);
    track.straight(0, 0);
    track.straight(0, 5);
    expect(track.long()).toBeCloseTo(15);
  });

  it('counts the length of paper from the given origin', () => {
    const data = ribbon(
      [
        [10, 0],
        [0, 0],
      ],
      4,
      10,
    );
    const lengths = data.filter((_, i) => i % STRIDE === 7);
    expect([Math.min(...lengths), Math.max(...lengths)]).toEqual([-10, 0]);
  });
});
