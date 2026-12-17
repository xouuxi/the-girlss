/* The press engine (WebGL2, no library).
   One unit = one pixel of the printed page: when the camera faces it, the paper web covers
   the screen to the pixel and the site can take over without a jump. */
import { buildDelivery, foldSheet } from './machines/delivery';
import { buildOpening } from './machines/opening';
import { buildPassage } from './machines/passage';
import { createRenderer } from './renderer';
import { createStage } from './stage';
import type { Part } from './types';

export { FOV, keys, path } from './camera';
export type { Camera, CameraKey, DrawState } from './types';

export type Press = NonNullable<ReturnType<typeof createPress>>;

/** Returns null when WebGL2 is not available. */
export function createPress(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) return null;
  const stage = createStage(gl);
  const renderer = createRenderer(stage, canvas);
  let sheet: Part | null = null;

  return {
    ...renderer,
    max: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
    build: (W: number, H: number, margin: number) => buildOpening(stage, W, H, margin),
    passage: (W: number, H: number, margin: number) => buildPassage(stage, W, H, margin),
    end(W: number, H: number, margin: number) {
      const delivery = buildDelivery(stage, W, H, margin);
      sheet = delivery.sheet;
      return { y: delivery.y, z: delivery.z };
    },
    fold(k: number) {
      if (sheet) foldSheet(stage, sheet, k);
    },
    release: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
