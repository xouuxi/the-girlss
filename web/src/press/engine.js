/* The press engine (WebGL2, no library).
   One unit = one pixel of the printed page: when the camera faces it, the paper web covers
   the screen to the pixel and the site can take over without a jump. */

const SCENE_VS = `#version 300 es
in vec3 aPos; in vec3 aNor; in vec2 aUV;
uniform mat4 uView; uniform vec3 uCenter; uniform float uAngle;
out vec3 vWorld; out vec3 vNor; out vec2 vUV; out vec3 vLocal;
void main() {
  float c = cos(uAngle), s = sin(uAngle);
  mat3 r = mat3(1., 0., 0., 0., c, s, 0., -s, c);
  vWorld = uCenter + r * aPos; vNor = r * aNor; vUV = aUV; vLocal = aPos;
  gl_Position = uView * vec4(vWorld, 1.);
}`;

const SCENE_FS = `#version 300 es
precision highp float;
in vec3 vWorld; in vec3 vNor; in vec2 vUV; in vec3 vLocal;
uniform sampler2D uPlate;
uniform int uLoose;
uniform int uKind;          // 0 paper, 1 steel, 2 frame, 3 floor, 4 lamp, 5 inker, 6 brass
uniform float uPeriod, uShift, uSmear, uFlat, uReach, uUnit;
uniform vec3 uEye, uRoom, uTint;
out vec4 color;
const vec3 SUN = normalize(vec3(-.35, .8, .5));
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 n = normalize(vNor), toEye = normalize(uEye - vWorld);
  vec2 under = (vWorld.xz - vec2(0., -uUnit * .9)) / (uUnit * 3.4);
  float pool = .22 + .78 * exp(-dot(under, under));
  float farness = smoothstep(uUnit * 3., uUnit * 9., -vWorld.z) * (1. - uFlat);
  vec3 c;
  if (uKind == 0) {
    float y = (vUV.y + uShift) / uPeriod;
    vec3 sum = vec3(0.);
    if (uSmear < .00002) sum = texture(uPlate, vec2(vUV.x, y)).rgb;
    else {
      float noise = hash(gl_FragCoord.xy) - .5;
      for (int i = 0; i < 16; i++) sum += texture(uPlate, vec2(vUV.x, y + ((float(i) + .5 + noise) / 16. - .5) * uSmear)).rgb;
      sum /= 16.;
    }
    if (uLoose == 1 && !gl_FrontFacing) sum = vec3(.84, .77, .79);
    if (dot(n, toEye) < 0.) n = -n;
    float lum = .36 + .66 * clamp(dot(n, SUN), 0., 1.);
    float glint = pow(clamp(dot(n, normalize(SUN + toEye)), 0., 1.), 30.) * .2;
    float paperGrain = (hash(floor(vec2(vUV.x * 900., (vUV.y + uShift) * .5))) - .5) * .05;
    c = sum * mix(lum * pool + paperGrain, 1., uFlat) + glint * pool * (1. - uFlat);
  } else if (uKind == 1 || uKind == 5 || uKind == 6) {
    vec3 mirrored = reflect(-toEye, n);
    float lamps = smoothstep(.45, .85, mirrored.y) + .5 * smoothstep(.09, 0., abs(mirrored.y - .22));
    float rim = pow(1. - clamp(dot(n, toEye), 0., 1.), 3.);
    float diff = clamp(dot(n, SUN), 0., 1.);
    float brush = (hash(vec2(floor(vWorld.x * .6), 7.)) - .5) * .07;
    float turn = fract(atan(vLocal.y, vLocal.z) / 6.2831853);
    float seam = smoothstep(.016, 0., abs(turn - .5)) * .18 * step(abs(n.x), .5);
    if (uKind == 1) c = vec3(.1, .1, .11) + diff * vec3(.34, .33, .34) + lamps * vec3(1., .94, .9) * .75 + rim * .25 + brush - seam;
    else if (uKind == 6) c = vec3(.2, .16, .08) + diff * vec3(.5, .42, .2) + lamps * vec3(1., .9, .6) * .4 + rim * .15 - seam;
    else c = uTint * (.22 + .65 * diff) + lamps * .22 + rim * .1 - seam * .5;
    c *= .4 + .6 * pool;
  } else if (uKind == 2) {
    float lum = .4 + .6 * clamp(dot(n, SUN), 0., 1.);
    vec2 g = abs(n.x) > .5 ? vWorld.zy : abs(n.y) > .5 ? vWorld.xz : vWorld.xy;
    vec2 r = (fract(g / (uUnit * .11)) - .5) * uUnit * .11;
    float rivet = smoothstep(uUnit * .011, uUnit * .008, length(r));
    c = uTint * lum * (.4 + .8 * pool) + rivet * .1 * lum + (hash(floor(g * .4)) - .5) * .015;
    c += pow(clamp(dot(n, normalize(SUN + toEye)), 0., 1.), 20.) * .12;
  } else if (uKind == 3) {
    vec2 d = abs(fract(vWorld.xz / (uUnit * .55)) - .5);
    float seam = smoothstep(.485, .5, max(d.x, d.y));
    c = uRoom * 1.25 + vec3(.075, .07, .05) * exp(-dot(under, under) * 1.3) - seam * .025;
    farness = max(farness, smoothstep(uUnit * 2.5, uUnit * 7., length(vWorld.xz)));
  } else c = uTint;
  color = vec4(mix(c, uRoom, farness), clamp(length(uEye - vWorld) / uReach, 0., 1.));
}`;

const POST_VS = `#version 300 es
in vec2 aCorner;
void main() { gl_Position = vec4(aCorner, 0., 1.); }`;

/* depth of field, vignette and grain: all fade out when we arrive head-on */
const POST_FS = `#version 300 es
precision highp float;
uniform sampler2D uImage; uniform vec2 uSize; uniform float uFocus, uAperture, uFlat, uTime;
out vec4 color;
void main() {
  vec2 p = gl_FragCoord.xy / uSize;
  vec4 here = texture(uImage, p);
  float r = clamp(abs(here.a - uFocus) * uAperture, 0., 16.);
  vec3 c = here.rgb;
  if (r > .6) {
    for (int i = 1; i < 24; i++) {
      float a = float(i) * 2.39996, d = sqrt(float(i) / 24.) * r;
      c += texture(uImage, p + vec2(cos(a), sin(a)) * d / uSize).rgb;
    }
    c /= 24.;
  }
  vec2 v = p - .5;
  c *= 1. - dot(v, v) * .9 * (1. - uFlat);
  c += (fract(sin(dot(gl_FragCoord.xy + uTime, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .045 * (1. - uFlat);
  color = vec4(c, 1.);
}`;

const POINT_VS = `#version 300 es
in vec3 aPos; uniform mat4 uView; uniform float uTime, uUnit;
void main() {
  vec3 p = aPos;
  p.y += sin(uTime * .25 + aPos.x * .02) * uUnit * .05;
  p.x += cos(uTime * .18 + aPos.z * .01) * uUnit * .05;
  gl_Position = uView * vec4(p, 1.);
  gl_PointSize = clamp(uUnit * 3.2 / gl_Position.w, 1., 4.);
}`;
const POINT_FS = `#version 300 es
precision highp float; uniform float uFlat; out vec4 color;
void main() { color = vec4(1., .9, .86, .22 * (1. - uFlat)); }`;

const spline = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/* the camera glides through a series of positions */
export function path(keys, t) {
  let n = keys.findIndex((k, i) => i < keys.length - 1 && t <= keys[i + 1].at);
  if (n < 0) n = keys.length - 2;
  const [a, b, c, d] = [keys[Math.max(0, n - 1)], keys[n], keys[n + 1], keys[Math.min(keys.length - 1, n + 2)]];
  const k = Math.max(0, Math.min(1, (t - b.at) / (c.at - b.at)));
  const vec = name => [0, 1, 2].map(i => spline(a[name][i], b[name][i], c[name][i], d[name][i], k));
  return { eye: vec('eye'), target: vec('target'), fov: spline(a.fov, b.fov, c.fov, d.fov, k), roll: spline(a.roll, b.roll, c.roll, d.roll, k) };
}

function viewMatrix(cam, ratio, near, end) {
  const f = 1 / Math.tan(cam.fov / 2), [ex, ey, ez] = cam.eye;
  let z = [ex - cam.target[0], ey - cam.target[1], ez - cam.target[2]];
  const normalize = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  z = normalize(z);
  const x = normalize(cross([Math.sin(cam.roll), Math.cos(cam.roll), 0], z)), y = cross(z, x);
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const t = [-dot(x, cam.eye), -dot(y, cam.eye), -dot(z, cam.eye)];
  const A = (end + near) / (near - end), B = 2 * end * near / (near - end), lines = [x, y, z];
  const m = [];
  for (let col = 0; col < 4; col++) {
    const v = col < 3 ? lines.map(l => l[col]) : t;
    m.push(f / ratio * v[0], f * v[1], A * v[2] + (col === 3 ? B : 0), -v[2]);
  }
  return new Float32Array(m);
}

export function createPress(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) return null;
  const makeProgram = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    ['aPos', 'aNor', 'aUV'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    const locations = {};
    return { p, u: n => (n in locations ? locations[n] : (locations[n] = gl.getUniformLocation(p, n))) };
  };
  const scene = makeProgram(SCENE_VS, SCENE_FS), post = makeProgram(POST_VS, POST_FS), points = makeProgram(POINT_VS, POINT_FS);

  /* ── shape factories ── */
  const buffer = (data, layout) => {
    const vao = gl.createVertexArray(), b = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    let stride = 0;
    layout.forEach(([i, n]) => (stride += n));
    let skip = 0;
    for (const [i, n] of layout) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, skip * 4);
      skip += n;
    }
    gl.bindVertexArray(null);
    return { vao, b, n: data.length / stride };
  };
  const mesh = data => buffer(data, [[0, 3], [1, 3], [2, 2]]);
  const quad = (d, a, b, c, e, n) => { for (const p of [a, b, c, a, c, e]) d.push(...p, ...n, 0, 0); };
  function box(d, cx, cy, cz, sx, sy, sz) {
    const x = [cx - sx / 2, cx + sx / 2], y = [cy - sy / 2, cy + sy / 2], z = [cz - sz / 2, cz + sz / 2];
    quad(d, [x[0], y[0], z[1]], [x[1], y[0], z[1]], [x[1], y[1], z[1]], [x[0], y[1], z[1]], [0, 0, 1]);
    quad(d, [x[1], y[0], z[0]], [x[0], y[0], z[0]], [x[0], y[1], z[0]], [x[1], y[1], z[0]], [0, 0, -1]);
    quad(d, [x[1], y[0], z[1]], [x[1], y[0], z[0]], [x[1], y[1], z[0]], [x[1], y[1], z[1]], [1, 0, 0]);
    quad(d, [x[0], y[0], z[0]], [x[0], y[0], z[1]], [x[0], y[1], z[1]], [x[0], y[1], z[0]], [-1, 0, 0]);
    quad(d, [x[0], y[1], z[1]], [x[1], y[1], z[1]], [x[1], y[1], z[0]], [x[0], y[1], z[0]], [0, 1, 0]);
    quad(d, [x[0], y[0], z[0]], [x[1], y[0], z[0]], [x[1], y[0], z[1]], [x[0], y[0], z[1]], [0, -1, 0]);
  }
  /* a thick disc around the X axis; with teeth, it is a gear wheel */
  function disc(d, x, long, radius, sides, teeth = 0) {
    const r = i => teeth && Math.floor(i / 2) % 2 ? radius * 1.14 : radius;
    for (let i = 0; i < sides; i++) {
      const a = i / sides * Math.PI * 2, b = (i + 1) / sides * Math.PI * 2, ra = r(i), rb = teeth ? r(i) : radius;
      const p = (ang, ray, px) => [px, Math.sin(ang) * ray, Math.cos(ang) * ray];
      const x0 = x - long / 2, x1 = x + long / 2;
      const na = [0, Math.sin(a), Math.cos(a)], nb = [0, Math.sin(b), Math.cos(b)];
      for (const [pos, nor] of [[p(a, ra, x0), na], [p(a, ra, x1), na], [p(b, rb, x1), nb], [p(a, ra, x0), na], [p(b, rb, x1), nb], [p(b, rb, x0), nb]]) d.push(...pos, ...nor, 0, 0);
      for (const [px, s] of [[x0, -1], [x1, 1]]) for (const q of [[px, 0, 0], p(a, ra, px), p(b, rb, px)]) d.push(...q, s, 0, 0, 0, 0);
      if (teeth && r(i) !== r((i + 1) % sides)) {
        const h = r((i + 1) % sides), n = [0, Math.cos(b), -Math.sin(b)];
        quad(d, p(b, rb, x0), p(b, rb, x1), p(b, h, x1), p(b, h, x0), n);
      }
    }
  }

  function rollerFactory(piece, W, H, wide, floor, olive) {
    const side = wide / 2;
    function roller(y, z, ray, opts = {}) {
      const body = [], hub = [], gear = [];
      disc(body, 0, wide + W * .05, ray, 40);
      piece(body, opts.kind || 1, [0, y, z], { tint: opts.tint, spin: 1 / ray });
      for (const c of [-1, 1]) {
        disc(hub, c * (side + W * .045), W * .03, ray * .42, 24);
        for (let k = 0; k < 6; k++) {
          const a = k / 6 * Math.PI * 2, b = [];
          disc(b, c * (side + W * .064), W * .008, ray * .07, 8);
          for (let i = 0; i < b.length; i += 8) { b[i + 1] += Math.sin(a) * ray * .29; b[i + 2] += Math.cos(a) * ray * .29; }
          for (const v of b) hub.push(v);
        }
      }
      piece(hub, 6, [0, y, z], { spin: 1 / ray });
      if (opts.gear) {
        disc(gear, side + W * .095, W * .018, ray * 1.05, 48, 1);
        disc(gear, side + W * .11, W * .012, ray * .3, 16);
        piece(gear, opts.gear === 2 ? 1 : 6, [0, y, z], { spin: 1 / ray });
      }
      const frameParts = [];
      for (const c of [-1, 1]) {
        box(frameParts, c * (side + W * .075), y, z, W * .022, ray * 1.5, ray * 1.5);
        box(frameParts, c * (side + W * .075), (y + floor) / 2, z, W * .018, y - floor, ray * .7);
        box(frameParts, c * (side + W * .075), floor + H * .03, z, W * .06, H * .06, ray * 2);
      }
      piece(frameParts, 2, [0, 0, 0], { tint: olive });
    }
    return roller;
  }

  /* ── the machine, for a W × H page ── */
  let pieces = [], strip = null, L = {}, dust = null;
  function build(W, H, margin) {
    for (const p of pieces) { gl.deleteBuffer(p.m.b); gl.deleteVertexArray(p.m.vao); }
    pieces = [];
    const wide = W * (1 + 2 * margin), r = H * .11, floor = -H * 1.75;
    const upper = H / 2 + H * .14, bridge = upper + r, G = H * 3.4, lower = -H / 2 - H * .34;
    L = { W, H, wide, r, bridge, G };
    const piece = (data, kind, centre = [0, 0, 0], opts = {}) => pieces.push({ m: mesh(data), kind, centre, tint: [1, 1, 1], spin: 0, ...opts });

    /* the paper web: goes down to the back, runs along the bridge, over the roller, falls facing us */
    const track = [], arc = (n, cy, cz, a0, a1) => { for (let i = 1; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; track.push([cy + Math.sin(a) * r, cz + Math.cos(a) * r, Math.sin(a), Math.cos(a)]); } };
    const straight = (n, y0, z0, y1, z1, ny, nz) => { for (let i = 1; i <= n; i++) track.push([y0 + (y1 - y0) * i / n, z0 + (z1 - z0) * i / n, ny, nz]); };
    const back = -G - r;
    track.push([bridge + r + H * 2.6, back - r, 0, 1]);
    straight(8, bridge + r + H * 2.6, back - r, bridge + r, back - r, 0, 1);
    /* quarter turn at the back: from vertical to horizontal */
    for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; track.push([bridge + r - Math.sin(a) * r, back - r + (1 - Math.cos(a)) * r, Math.sin(a), Math.cos(a)]); }
    straight(60, bridge, back, bridge, -r, 1, 0);
    arc(18, upper, -r, Math.PI / 2, 0);
    const beforeFace = measureLength();
    straight(50, upper, 0, lower, 0, 0, 1);
    arc(18, lower, -r, 0, -Math.PI / 2);
    straight(20, lower - r, -r, lower - r, -H * 1.6, -1, 0);
    function measureLength() { let s = 0; for (let i = 1; i < track.length; i++) s += Math.hypot(track[i][0] - track[i - 1][0], track[i][1] - track[i - 1][1]); return s; }
    L.upper = beforeFace + (upper - H / 2); // web length up to the top edge of the screen
    const d = [];
    let s = 0;
    for (let i = 1; i < track.length; i++) {
      const [a, b] = [track[i - 1], track[i]], s0 = s;
      s += Math.hypot(b[0] - a[0], b[1] - a[1]);
      const v = (p, u, long) => [u ? wide / 2 : -wide / 2, p[0], p[1], 0, p[2], p[3], u, long - L.upper];
      d.push(...v(a, 0, s0), ...v(b, 0, s), ...v(b, 1, s), ...v(a, 0, s0), ...v(b, 1, s), ...v(a, 1, s0));
    }
    strip = mesh(d);
    piece([], 0);
    pieces.at(-1).m = strip;

    const olive = [.19, .24, .12], dark = [.11, .14, .07], rose = [.72, .42, .5], mint = [.5, .7, .4];
    const side = wide / 2;
    const roller = rollerFactory(piece, W, H, wide, floor, olive);
    roller(upper, -r, r * .985, { gear: 1 });
    roller(lower, -r, r * .985, { gear: 1 });
    roller(bridge + r, back + .001, r * .98);
    for (let i = 1; i <= 5; i++) roller(bridge - r * .56, -r - (G - r) * i / 6, r * .55, { gear: i % 2 ? 2 : 0 });
    /* inking trains: pink and green rubber, on both sides of the web */
    for (const [z, t1, t2] of [[-G * .42, rose, mint], [-G * .72, mint, rose]]) {
      roller(bridge + r * 2.3, z, r * .9, { kind: 5, tint: t1, gear: 1 });
      roller(bridge + r * 3.75, z - r * .7, r * .55, { kind: 5, tint: t2 });
      roller(bridge + r * 4.6, z + r * .15, r * .42, { gear: 2 });
      const arch = [];
      for (const c of [-1, 1]) box(arch, c * (side + W * .13), (bridge + r * 5.6 + floor) / 2, z, W * .03, bridge + r * 5.6 - floor, H * .16);
      box(arch, 0, bridge + r * 5.8, z, wide + W * .29, H * .09, H * .16);
      box(arch, 0, bridge + r * 5.25, z + r * .15, wide + W * .1, H * .035, H * .07);
      piece(arch, 2, [0, 0, 0], { tint: olive });
      const led = [];
      for (let k = -2; k <= 2; k++) box(led, k * W * .045, bridge + r * 5.8, z + H * .083, W * .014, H * .018, H * .004);
      piece(led, 4, [0, 0, 0], { tint: k2(z) });
    }
    function k2(z) { return z > -G * .5 ? [.74, .9, .64] : [.95, .66, .74]; }
    /* side beams, crossbars and guard rails */
    const long = [];
    for (const c of [-1, 1]) {
      box(long, c * (side + W * .1), bridge - r * 1.7, -G / 2, W * .02, H * .09, G);
      box(long, c * (side + W * .1), floor + H * .5, -G / 2, W * .014, H * .05, G);
      for (let i = 0; i <= 12; i++) box(long, c * (side + W * .17), bridge - H * .1, -G * i / 12, W * .006, H * .34, W * .006);
      box(long, c * (side + W * .17), bridge + H * .07, -G / 2, W * .008, H * .012, G);
    }
    for (let i = 0; i <= 4; i++) box(long, 0, floor + H * .2, -G * i / 4, wide + W * .2, H * .05, H * .06);
    piece(long, 2, [0, 0, 0], { tint: dark });
    /* hanging lamps */
    const tubes = [], hoods = [];
    for (let i = 0; i < 4; i++) {
      const z = -G * (.12 + i * .27), y = bridge + H * 1.25;
      box(tubes, 0, y, z, wide * .86, H * .022, H * .05);
      box(hoods, 0, y + H * .038, z, wide * .9, H * .05, H * .11);
      for (const c of [-1, 1]) box(hoods, c * wide * .36, y + H * .9, z, W * .004, H * 1.7, W * .004);
    }
    piece(tubes, 4, [0, 0, 0], { tint: [1, .95, .93] });
    piece(hoods, 2, [0, 0, 0], { tint: dark });
    /* the stack of copies and the reels on the floor */
    const stacks = [];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9 - k * 2; i++) box(stacks, -(side + W * .42) + (k % 2) * W * .012, floor + H * .02 + i * H * .03, -H * (.5 + k * .75), W * .24, H * .022, H * .5);
    piece(stacks, 4, [0, 0, 0], { tint: [.34, .29, .29] });
    for (let k = 0; k < 2; k++) {
      const reel = [], axle = [];
      disc(reel, 0, W * .3, H * .3, 40);
      piece(reel, 4, [side + W * .45, floor + H * .3, -H * (.7 + k * .9)], { tint: [.3, .25, .26] });
      disc(axle, 0, W * .32, H * .07, 16);
      piece(axle, 6, [side + W * .45, floor + H * .3, -H * (.7 + k * .9)]);
    }
    const s0 = [];
    quad(s0, [-W * 9, floor, H * 6], [W * 9, floor, H * 6], [W * 9, floor, -H * 12], [-W * 9, floor, -H * 12], [0, 1, 0]);
    piece(s0, 3);
    const grains = [];
    let g = 7;
    const random = () => (g = (g * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) grains.push((random() - .5) * wide * 1.8, bridge + random() * H * 1.1, -random() * G);
    if (dust) { gl.deleteBuffer(dust.b); gl.deleteVertexArray(dust.vao); }
    dust = buffer(grains, [[0, 3]]);
    return L;
  }

  /* ── tools shared by the passages and the ending ── */
  const OLIVE = [.19, .24, .12], DARK = [.11, .14, .07], ROSE_T = [.72, .42, .5], MINT_T = [.5, .7, .4];
  function empty() {
    for (const p of pieces) { gl.deleteBuffer(p.m.b); gl.deleteVertexArray(p.m.vao); }
    pieces = [];
    if (dust) { gl.deleteBuffer(dust.b); gl.deleteVertexArray(dust.vao); dust = null; }
  }
  const piece = (data, kind, centre = [0, 0, 0], opts = {}) => {
    const p = { m: mesh(data), kind, centre, tint: [1, 1, 1], spin: 0, ...opts };
    pieces.push(p);
    return p;
  };
  /* a paper ribbon along [y, z] points; v = length travelled since "origin" */
  function ribbon(track, wide, origin) {
    const d = [];
    let s = 0;
    for (let i = 1; i < track.length; i++) {
      const [a, b] = [track[i - 1], track[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1e-6) continue;
      const n = [0, (b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      const v = (p, u, long) => [u ? wide / 2 : -wide / 2, p[0], p[1], ...n, u, long - origin];
      d.push(...v(a, 0, s), ...v(b, 0, s + l), ...v(b, 1, s + l), ...v(a, 0, s), ...v(b, 1, s + l), ...v(a, 1, s));
      s += l;
    }
    return d;
  }
  function tracker(startEl) {
    const c = [startEl];
    let s = 0;
    const push2 = (y, z) => { const d = c[c.length - 1]; s += Math.hypot(y - d[0], z - d[1]); c.push([y, z]); };
    return {
      c, long: () => s,
      straight(y, z) { const [y0, z0] = c[c.length - 1]; for (let i = 1; i <= 30; i++) push2(y0 + (y - y0) * i / 30, z0 + (z - z0) * i / 30); },
      arc(cy, cz, r, a0, a1) { for (let i = 1; i <= 18; i++) { const a = a0 + (a1 - a0) * i / 18; push2(cy + Math.sin(a) * r, cz + Math.cos(a) * r); } },
    };
  }
  function arch(z, W, wide, floor, upper, H, tint) {
    const b = [], leds = [];
    for (const c of [-1, 1]) box(b, c * (wide / 2 + W * .14), (upper + floor) / 2, z, W * .03, upper - floor, H * .16);
    box(b, 0, upper, z, wide + W * .31, H * .08, H * .16);
    for (let k = -2; k <= 2; k++) box(leds, k * W * .045, upper, z + H * .083, W * .014, H * .018, H * .004);
    piece(b, 2, [0, 0, 0], { tint: OLIVE });
    piece(leds, 4, [0, 0, 0], { tint: tint });
  }
  function addFloor(W, H, floor) {
    const d = [];
    quad(d, [-W * 9, floor, H * 7], [W * 9, floor, H * 7], [W * 9, floor, -H * 14], [-W * 9, floor, -H * 14], [0, 1, 0]);
    piece(d, 3);
  }
  function grains(W, H, y0, y1) {
    const g = [];
    let n = 11;
    const random = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 220; i++) g.push((random() - .5) * W * 2, y0 + random() * (y1 - y0), (random() - .7) * H * 3);
    dust = buffer(g, [[0, 3]]);
  }

  /* ── a passage: from the page being read to the next one, through the machine ── */
  function passage(W, H, margin) {
    empty();
    const wide = W * (1 + 2 * margin), r = H * .11, edge = H * .14, f = H * .3;
    const y1 = -H / 2 - edge, p = y1 - 4 * r - H / 2 - edge, floor = p - H * 1.3, back = -H * 2.4, PI = Math.PI;
    const t = tracker([H * 2.6, 0]);
    t.straight(H / 2, 0);
    const s1 = t.long();
    t.straight(y1, 0);
    /* under the first roller, towards the back, U-turn, back to us, then another drop */
    for (let i = 1; i <= 16; i++) { const a = i / 16 * PI / 2; t.straight(y1 - Math.sin(a) * r, -r + Math.cos(a) * r); }
    t.straight(y1 - r, back);
    for (let i = 1; i <= 24; i++) { const a = i / 24 * PI; t.straight(y1 - 2 * r + Math.cos(a) * r, back - Math.sin(a) * r); }
    t.straight(y1 - 3 * r, f - r);
    for (let i = 1; i <= 16; i++) { const a = i / 16 * PI / 2; t.straight(y1 - 4 * r + Math.cos(a) * r, f - r + Math.sin(a) * r); }
    t.straight(p + H / 2, f);
    const s2 = t.long();
    t.straight(p - H / 2 - edge, f);
    for (let i = 1; i <= 16; i++) { const a = i / 16 * PI / 2; t.straight(p - H / 2 - edge - Math.sin(a) * r, f - r + Math.cos(a) * r); }
    t.straight(p - H / 2 - edge - r, back);
    piece(ribbon(t.c, wide, s1), 0);
    strip = pieces.at(-1).m;

    const roller = rollerFactory(piece, W, H, wide, floor, OLIVE);
    roller(y1, -r, r * .985, { gear: 1 });
    roller(y1 - 2 * r, back, r * .97, { gear: 2 });
    roller(y1 - 4 * r, f - r, r * .985, { gear: 1 });
    roller(p - H / 2 - edge, f - r, r * .985);
    for (let i = 1; i <= 3; i++) {
      roller(y1 + r * .05, -r + (back + r) * i / 4, r * .5, { gear: i % 2 ? 2 : 0 });
      roller(y1 - 3.55 * r, -r + (back + r) * i / 4, r * .45);
    }
    for (const [z, t1, t2] of [[back * .38, ROSE_T, MINT_T], [back * .72, MINT_T, ROSE_T]]) {
      roller(y1 + r * 2.2, z, r * .9, { kind: 5, tint: t1, gear: 1 });
      roller(y1 + r * 3.6, z - r * .7, r * .55, { kind: 5, tint: t2 });
      arch(z, W, wide, floor, y1 + r * 5.4, H, t1 === ROSE_T ? [.95, .66, .74] : [.74, .9, .64]);
    }
    arch(f - H * .55, W, wide, floor, y1 - r * .4, H, [.74, .9, .64]);
    const long = [];
    for (const c of [-1, 1]) for (const y of [y1 - 2 * r, p - H * .2]) box(long, c * (wide / 2 + W * .12), y, back / 2, W * .02, H * .06, -back);
    piece(long, 2, [0, 0, 0], { tint: DARK });
    const tubes = [];
    for (const [y, z] of [[y1 + H * .9, back * .3], [p + H * .55, back * .25 + f], [y1 + H * .9, back * .85]]) box(tubes, 0, y, z, wide * .8, H * .02, H * .05);
    piece(tubes, 4, [0, 0, 0], { tint: [1, .95, .93] });
    addFloor(W, H, floor);
    grains(W, H, p, H * .6);
    L = { W, H, wide, r };
    return { s1, s2, y: p, z: f };
  }

  /* ── the delivery end of the press: cut, fold, stack ── */
  let foldSheet = null;
  const ROWS = 48;
  function end(W, H, margin, periodH) {
    empty();
    const wide = W * (1 + 2 * margin), r = H * .11, edge = H * .14, floor = -H * 2, beltY = -H * 1.05, beltZ = H * .25, PI = Math.PI;
    /* the web coming from above stops at the cut */
    const t = tracker([H * 2.8, -H * .9]);
    t.straight(H * 1.35, 0);
    t.straight(H / 2, 0);
    const arrival = piece(ribbon(t.c, wide, t.long()), 0, [0, 0, 0], { still: true });
    foldSheet = piece(new Array(ROWS * 6 * 8).fill(0), 0, [0, 0, 0], { still: true, loose: 1 });
    const roller = rollerFactory(piece, W, H, wide, floor, OLIVE);
    /* the knife cylinder, then the folding rollers */
    roller(H / 2 + edge + r * 1.1, -r * 1.3, r, { gear: 1 });
    roller(H / 2 + edge + r * 1.1, r * 1.5, r * .8, { kind: 6, gear: 2 });
    const blades = [];
    disc(blades, 0, wide * 1.01, r * 1.04, 48, 1);
    piece(blades, 1, [0, H / 2 + edge + r * 3.4, -r * 1.3], { spin: 1 / r });
    roller(-H / 2 - edge * 1.6, -r * 2.2, r * .7, { kind: 5, tint: ROSE_T, gear: 1 });
    roller(-H / 2 - edge * 1.6, -r * 4.4, r * .7, { kind: 5, tint: MINT_T });
    arch(-H * .75, W, wide, floor, H * 1.1, H, [.95, .66, .74]);
    /* the delivery belt and the copies already folded */
    const belt = [], feet = [];
    box(belt, 0, beltY - H * .07, -H * .9, wide * 1.12, H * .1, H * 3.2);
    for (const c of [-1, 1]) for (const z of [H * .6, -H * .9, -H * 2.3]) box(feet, c * wide * .53, (beltY + floor) / 2, z, W * .025, beltY - floor, H * .08);
    piece(belt, 2, [0, 0, 0], { tint: DARK });
    piece(feet, 2, [0, 0, 0], { tint: OLIVE });
    for (let i = 1; i <= 8; i++) roller(beltY - H * .14, H * .65 - i * H * .38, r * .42);
    for (let i = 1; i <= 3; i++) {
      const z = beltZ - i * H * .66, y = beltY + H * .012 * (4 - i), d = [], stackSide = [];
      const v = (x, dz, u, w) => [x, y, z + dz, 0, 1, 0, u, w];
      const x = wide / 2, h = H / 4;
      d.push(...v(-x, -h, 0, 0), ...v(-x, h, 0, H / 2), ...v(x, h, 1, H / 2), ...v(-x, -h, 0, 0), ...v(x, h, 1, H / 2), ...v(x, -h, 1, 0));
      piece(d, 0, [0, 0, 0], { still: true });
      box(stackSide, 0, (y + beltY) / 2 - H * .002, z, wide * .998, y - beltY - H * .006, H / 2 * .996);
      piece(stackSide, 4, [0, 0, 0], { tint: [.55, .47, .49] });
    }
    addFloor(W, H, floor);
    grains(W, H, beltY, H);
    strip = arrival.m;
    L = { W, H, wide, r, beltY, beltZ };
    return { y: beltY, z: beltZ };
  }

  const ramp = (a, b, k) => { const t = Math.max(0, Math.min(1, (k - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* k from 0 to 1: the sheet comes loose, its lower half folds behind, it lies down on the belt */
  function fold(k) {
    const { H, wide, beltY, beltZ } = L;
    const drop = ramp(.1, .28, k), bend = ramp(.28, .56, k) * Math.PI * .994, lay = ramp(.54, .9, k), a = lay * Math.PI / 2;
    const middle = H / 4 * bend / Math.PI; // the centre of the visible part moves up while folding
    const goal = [beltY + H * .05, beltZ];
    const cy = (-drop * H * .12 + H / 4 * (bend / Math.PI)) * (1 - lay) + goal[0] * lay;
    const cz = goal[1] * lay;
    const point = (v, u) => {
      let y = H / 2 - v * H, z = 0; // sheet coordinates, before laying it down
      if (y < 0) { z = Math.sin(bend) * y - H * .004 * bend; y = Math.cos(bend) * y; }
      const ly = y - middle;
      return [(u - .5) * wide, cy + ly * Math.cos(a) + z * Math.sin(a), cz - ly * Math.sin(a) + z * Math.cos(a)];
    };
    const d = [];
    for (let i = 0; i < ROWS; i++) {
      const v0 = i / ROWS, v1 = (i + 1) / ROWS;
      const q = [[v0, 0], [v1, 0], [v1, 1], [v0, 0], [v1, 1], [v0, 1]];
      const [A, B, C] = [point(v0, 0), point(v1, 0), point(v1, 1)];
      const e1 = B.map((x, j) => x - A[j]), e2 = C.map((x, j) => x - A[j]);
      const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const l = Math.hypot(...n) || 1;
      for (const [v, u] of q) d.push(...point(v, u), n[0] / l, n[1] / l, n[2] / l, u, v * H);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, foldSheet.m.b);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(d));
  }

  /* ── the plate: the image printed on the web ── */
  const plate = gl.createTexture();
  let period = 1;
  function print(image, height) {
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
  const corners = buffer([-1, -1, 3, -1, -1, 3], [[0, 2]]);
  const multi = gl.createFramebuffer(), simple = gl.createFramebuffer(), colorBuffer = gl.createRenderbuffer(), depthBuffer = gl.createRenderbuffer(), image = gl.createTexture();
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
  let tw = 0, th = 0;
  function resize(w, h, dpr) {
    tw = Math.round(w * dpr); th = Math.round(h * dpr);
    canvas.width = tw; canvas.height = th;
    for (const [rb, format] of [[colorBuffer, gl.RGBA8], [depthBuffer, gl.DEPTH_COMPONENT24]]) {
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
  function draw(state) {
    const { cam, travel = 0, speed = 0, flat = 0, time = 0 } = state;
    const room = [.063, .082, .043], reach = L.H * 12;
    const m = viewMatrix(cam, tw / th, L.H * .04, L.H * 40);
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
    const blur = Math.min(.09, Math.abs(speed) * .022 / period);
    gl.uniform1f(scene.u('uFlat'), flat);
    gl.uniform1f(scene.u('uReach'), reach);
    gl.uniform1f(scene.u('uUnit'), L.H);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, plate);
    gl.uniform1i(scene.u('uPlate'), 0);
    for (const p of pieces) {
      gl.uniform1i(scene.u('uKind'), p.kind);
      gl.uniform3fv(scene.u('uCenter'), p.centre);
      gl.uniform3fv(scene.u('uTint'), p.tint || [1, 1, 1]);
      gl.uniform1f(scene.u('uAngle'), -travel * p.spin);
      gl.uniform1i(scene.u('uLoose'), p.loose || 0);
      gl.uniform1f(scene.u('uShift'), p.still ? 0 : travel);
      gl.uniform1f(scene.u('uSmear'), p.still ? 0 : blur);
      gl.bindVertexArray(p.m.vao);
      gl.drawArrays(gl.TRIANGLES, 0, p.m.n);
    }
    if (flat < 1 && dust) {
      gl.useProgram(points.p);
      gl.uniformMatrix4fv(points.u('uView'), false, m);
      gl.uniform1f(points.u('uTime'), time);
      gl.uniform1f(points.u('uUnit'), L.H);
      gl.uniform1f(points.u('uFlat'), flat);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ZERO, gl.ONE);
      gl.depthMask(false);
      gl.bindVertexArray(dust.vao);
      gl.drawArrays(gl.POINTS, 0, dust.n);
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
    gl.uniform1f(post.u('uFocus'), Math.min(1, d * .75 / reach));
    gl.uniform1f(post.u('uAperture'), (1 - flat) * th * .045);
    gl.uniform1f(post.u('uFlat'), flat);
    gl.uniform1f(post.u('uTime'), time % 7);
    gl.bindVertexArray(corners.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const release = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  return { build, passage, end, fold, print, resize, draw, release, max: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
}

/* camera positions around a W × H page seen head-on with the FOV angle */
export const FOV = 30 * Math.PI / 180;
export function keys(W, H) {
  const c = H / 2 / Math.tan(FOV / 2), bridge = H * .75, G = H * 3.4, l = Math.max(W, H * .9), deg = Math.PI / 180;
  return [
    { at: 0, eye: [W * .16, bridge + H * .1, -G * .1], target: [-W * .06, bridge + H * .08, -G * .8], fov: 58 * deg, roll: -.11 },
    { at: .24, eye: [W * .34, bridge + H * .42, -G * .02], target: [-W * .08, bridge, -G * .55], fov: 52 * deg, roll: -.03 },
    { at: .5, eye: [-l * .82, bridge + H * .72, H * 1.75], target: [0, H * .34, -G * .2], fov: 42 * deg, roll: .05 },
    { at: .8, eye: [-l * .2, H * .28, c * 1.2], target: [0, H * .04, 0], fov: 32 * deg, roll: .008 },
    { at: 1, eye: [0, 0, c], target: [0, 0, 0], fov: FOV, roll: 0 },
  ];
}
