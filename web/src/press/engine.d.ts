/* Types of the WebGL2 engine (engine.js). */
export interface Camera { eye: number[]; target: number[]; fov: number; roll: number }
export interface CameraKey extends Camera { at: number }
export interface Press {
  max: number;
  build(l: number, h: number, margin: number): void;
  print(image: HTMLCanvasElement, height: number): void;
  resize(l: number, h: number, dpr: number): void;
  draw(state: { cam: Camera; travel: number; speed: number; flat: number; time: number }): void;
  passage(l: number, h: number, margin: number): { s1: number; s2: number; y: number; z: number };
  end(l: number, h: number, margin: number): { y: number; z: number };
  fold(k: number): void;
  release(): void;
}
export const FOV: number;
export function keys(l: number, h: number): CameraKey[];
export function path(keys: CameraKey[], t: number): Camera;
export function createPress(canvas: HTMLCanvasElement): Press | null;
