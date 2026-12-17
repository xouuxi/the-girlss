export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** smoothstep */
export const smooth = (k: number) => k * k * (3 - 2 * k);
