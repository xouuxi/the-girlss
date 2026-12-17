export interface Camera {
  eye: number[];
  target: number[];
  fov: number;
  roll: number;
}

/** A camera position at a given moment (0..1) of a move. */
export interface CameraKey extends Camera {
  at: number;
}

export interface Mesh {
  vao: WebGLVertexArrayObject;
  buffer: WebGLBuffer;
  count: number;
}

/** Shader material: 0 paper, 1 steel, 2 frame, 3 floor, 4 lamp, 5 inker, 6 brass. */
export type Material = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface PartOptions {
  tint?: number[];
  /** rotation per pixel of paper travelled (rollers) */
  spin?: number;
  /** the paper does not scroll on this part */
  still?: boolean;
  /** a loose sheet, plain on its back side */
  loose?: boolean;
}

export interface Part extends PartOptions {
  mesh: Mesh;
  kind: Material;
  centre: number[];
}

/** Dimensions of the machine that is currently built. */
export interface MachineSize {
  H: number;
  wide: number;
  beltY: number;
  beltZ: number;
}

export interface DrawState {
  cam: Camera;
  /** px of paper still to run */
  travel?: number;
  /** px/s */
  speed?: number;
  /** 0 = in the workshop, 1 = facing the page */
  flat?: number;
  time?: number;
}
