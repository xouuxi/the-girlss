/* Drawing: the plate printed on the web, the scene, then depth of field over it. */
import { viewMatrix } from './camera';
import { createProgram } from './program';
import { POINT_FS, POINT_VS, POST_FS, POST_VS, SCENE_FS, SCENE_VS } from './shaders';
import type { Stage } from './stage';
import type { DrawState } from './types';

export function createRenderer(stage: Stage, canvas: HTMLCanvasElement) {
  const { gl } = stage;
  const scene = createProgram(gl, SCENE_VS, SCENE_FS),
    post = createProgram(gl, POST_VS, POST_FS),
    points = createProgram(gl, POINT_VS, POINT_FS);

  /* ── the plate: the image printed on the web ── */
  const plate = gl.createTexture();
  let period = 1;
  function print(image: TexImageSource, height: number) {
    period = height;
    gl.bindTexture(gl.TEXTURE_2D, plate);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 16);
  }

  /* ── render targets ── */
  const corners = stage.createBuffer([-1, -1, 3, -1, -1, 3], [[0, 2]]);
  const multi = gl.createFramebuffer(),
    simple = gl.createFramebuffer(),
    colorBuffer = gl.createRenderbuffer(),
    depthBuffer = gl.createRenderbuffer(),
    image = gl.createTexture();
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
  let tw = 0,
    th = 0;
  function resize(w: number, h: number, dpr: number) {
    tw = Math.round(w * dpr);
    th = Math.round(h * dpr);
    canvas.width = tw;
    canvas.height = th;
    for (const [rb, format] of [
      [colorBuffer, gl.RGBA8],
      [depthBuffer, gl.DEPTH_COMPONENT24],
    ] as const) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, tw, th);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, multi);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colorBuffer);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuffer);
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, simple);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, image, 0);
  }

  /* state: cam, travel (px of paper still to run), speed (px/s), flat (0..1), time */
  function draw(state: DrawState) {
    const { cam, travel = 0, speed = 0, flat = 0, time = 0 } = state;
    const { H } = stage.size;
    const room = [0.063, 0.082, 0.043] as const,
      reach = H * 12;
    const m = viewMatrix(cam, tw / th, H * 0.04, H * 40);
    gl.bindFramebuffer(gl.FRAMEBUFFER, multi);
    gl.viewport(0, 0, tw, th);
    gl.clearColor(...room, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(scene.p);
    gl.uniformMatrix4fv(scene.u('uView'), false, m);
    gl.uniform3fv(scene.u('uEye'), cam.eye);
    gl.uniform3fv(scene.u('uRoom'), room);
    gl.uniform1f(scene.u('uPeriod'), period);
    const blur = Math.min(0.09, (Math.abs(speed) * 0.022) / period);
    gl.uniform1f(scene.u('uFlat'), flat);
    gl.uniform1f(scene.u('uReach'), reach);
    gl.uniform1f(scene.u('uUnit'), H);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, plate);
    gl.uniform1i(scene.u('uPlate'), 0);
    for (const p of stage.parts) {
      gl.uniform1i(scene.u('uKind'), p.kind);
      gl.uniform3fv(scene.u('uCenter'), p.centre);
      gl.uniform3fv(scene.u('uTint'), p.tint ?? [1, 1, 1]);
      gl.uniform1f(scene.u('uAngle'), -travel * (p.spin ?? 0));
      gl.uniform1i(scene.u('uLoose'), p.loose ? 1 : 0);
      gl.uniform1f(scene.u('uShift'), p.still ? 0 : travel);
      gl.uniform1f(scene.u('uSmear'), p.still ? 0 : blur);
      gl.bindVertexArray(p.mesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, p.mesh.count);
    }
    if (flat < 1 && stage.dust) {
      gl.useProgram(points.p);
      gl.uniformMatrix4fv(points.u('uView'), false, m);
      gl.uniform1f(points.u('uTime'), time);
      gl.uniform1f(points.u('uUnit'), H);
      gl.uniform1f(points.u('uFlat'), flat);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ZERO, gl.ONE);
      gl.depthMask(false);
      gl.bindVertexArray(stage.dust.vao);
      gl.drawArrays(gl.POINTS, 0, stage.dust.count);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, multi);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, simple);
    gl.blitFramebuffer(0, 0, tw, th, 0, 0, tw, th, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(post.p);
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.uniform1i(post.u('uImage'), 0);
    gl.uniform2f(post.u('uSize'), tw, th);
    const d = Math.hypot(...cam.eye.map((v, i) => v - cam.target[i]));
    gl.uniform1f(post.u('uFocus'), Math.min(1, (d * 0.75) / reach));
    gl.uniform1f(post.u('uAperture'), (1 - flat) * th * 0.045);
    gl.uniform1f(post.u('uFlat'), flat);
    gl.uniform1f(post.u('uTime'), time % 7);
    gl.bindVertexArray(corners.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return { print, resize, draw };
}
