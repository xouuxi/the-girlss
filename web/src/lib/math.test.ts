import { describe, expect, it } from 'vitest';
import { clamp01, smooth } from './math';

describe('clamp01', () => {
  it('keeps a value between 0 and 1', () => {
    expect([clamp01(-2), clamp01(0.4), clamp01(3)]).toEqual([0, 0.4, 1]);
  });
});

describe('smooth', () => {
  it('eases in and out between the same ends', () => {
    expect([smooth(0), smooth(0.5), smooth(1)]).toEqual([0, 0.5, 1]);
    expect(smooth(0.1)).toBeLessThan(0.1);
  });
});
