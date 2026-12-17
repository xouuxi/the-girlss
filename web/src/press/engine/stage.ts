/* The stage: the parts of the machine that is currently built, and their GPU buffers. */
import type { MachineSize, Material, Mesh, Part, PartOptions } from './types';

export type Stage = ReturnType<typeof createStage>;

export function createStage(gl: WebGL2RenderingContext) {
  /** An interleaved vertex buffer; layout = [attribute index, number of floats]. */
  const createBuffer = (data: number[], layout: [number, number][]): Mesh => {
    const vao = gl.createVertexArray(),
      buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const stride = layout.reduce((total, [, n]) => total + n, 0);
    let skip = 0;
    for (const [i, n] of layout) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, skip * 4);
      skip += n;
    }
    gl.bindVertexArray(null);
    return { vao, buffer, count: data.length / stride };
  };
  const dispose = (mesh: Mesh) => {
    gl.deleteBuffer(mesh.buffer);
    gl.deleteVertexArray(mesh.vao);
  };

  const stage = {
    gl,
    createBuffer,
    parts: [] as Part[],
    /** floating dust in the light */
    dust: null as Mesh | null,
    size: { H: 0, wide: 0, beltY: 0, beltZ: 0 } as MachineSize,

    add(data: number[], kind: Material, centre = [0, 0, 0], options: PartOptions = {}): Part {
      const part = {
        mesh: createBuffer(data, [
          [0, 3],
          [1, 3],
          [2, 2],
        ]),
        kind,
        centre,
        tint: [1, 1, 1],
        spin: 0,
        ...options,
      };
      stage.parts.push(part);
      return part;
    },
    setDust(points: number[]) {
      if (stage.dust) dispose(stage.dust);
      stage.dust = createBuffer(points, [[0, 3]]);
    },
    empty() {
      stage.parts.forEach(part => dispose(part.mesh));
      stage.parts = [];
      if (stage.dust) dispose(stage.dust);
      stage.dust = null;
    },
  };
  return stage;
}
