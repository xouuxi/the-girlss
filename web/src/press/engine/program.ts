/** Compiles a shader pair; u(name) returns a cached uniform location. */
export function createProgram(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    gl.attachShader(p, s);
  }
  ['aPos', 'aNor', 'aUV'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p);
  const locations: Record<string, WebGLUniformLocation | null> = {};
  return { p, u: (n: string) => (n in locations ? locations[n] : (locations[n] = gl.getUniformLocation(p, n))) };
}
