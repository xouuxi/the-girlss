/* Le moteur de la presse (WebGL2, sans bibliothèque).
   Une unité = un pixel de la page imprimée : quand la caméra est de face, la bande recouvre
   l'écran au pixel près et le site peut prendre le relais sans saut. */

const SCENE_VS = `#version 300 es
in vec3 aPos; in vec3 aNor; in vec2 aUV;
uniform mat4 uView; uniform vec3 uCentre; uniform float uAngle;
out vec3 vPlace; out vec3 vNor; out vec2 vUV; out vec3 vLocal;
void main() {
  float c = cos(uAngle), s = sin(uAngle);
  mat3 r = mat3(1., 0., 0., 0., c, s, 0., -s, c);
  vPlace = uCentre + r * aPos; vNor = r * aNor; vUV = aUV; vLocal = aPos;
  gl_Position = uView * vec4(vPlace, 1.);
}`;

const SCENE_FS = `#version 300 es
precision highp float;
in vec3 vPlace; in vec3 vNor; in vec2 vUV; in vec3 vLocal;
uniform sampler2D uPlate;
uniform int uLoose;
uniform int uKind;          // 0 papier, 1 acier, 2 bâti, 3 sol, 4 lampe, 5 encreur, 6 laiton
uniform float uPeriod, uShift, uSmear, uFlat, uReach, uUnit;
uniform vec3 uEye, uRoom, uTint;
out vec4 color;
const vec3 SUN = normalize(vec3(-.35, .8, .5));
float hasard(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 n = normalize(vNor), oeil = normalize(uEye - vPlace);
  vec2 sous = (vPlace.xz - vec2(0., -uUnit * .9)) / (uUnit * 3.4);
  float mare = .22 + .78 * exp(-dot(sous, sous));
  float loin = smoothstep(uUnit * 3., uUnit * 9., -vPlace.z) * (1. - uFlat);
  vec3 c;
  if (uKind == 0) {
    float y = (vUV.y + uShift) / uPeriod;
    vec3 somme = vec3(0.);
    if (uSmear < .00002) somme = texture(uPlate, vec2(vUV.x, y)).rgb;
    else {
      float bruit = hasard(gl_FragCoord.xy) - .5;
      for (int i = 0; i < 16; i++) somme += texture(uPlate, vec2(vUV.x, y + ((float(i) + .5 + bruit) / 16. - .5) * uSmear)).rgb;
      somme /= 16.;
    }
    if (uLoose == 1 && !gl_FrontFacing) somme = vec3(.84, .77, .79);
    if (dot(n, oeil) < 0.) n = -n;
    float lum = .36 + .66 * clamp(dot(n, SUN), 0., 1.);
    float reflet = pow(clamp(dot(n, normalize(SUN + oeil)), 0., 1.), 30.) * .2;
    float fibre = (hasard(floor(vec2(vUV.x * 900., (vUV.y + uShift) * .5))) - .5) * .05;
    c = somme * mix(lum * mare + fibre, 1., uFlat) + reflet * mare * (1. - uFlat);
  } else if (uKind == 1 || uKind == 5 || uKind == 6) {
    vec3 vu = reflect(-oeil, n);
    float lampes = smoothstep(.45, .85, vu.y) + .5 * smoothstep(.09, 0., abs(vu.y - .22));
    float bord = pow(1. - clamp(dot(n, oeil), 0., 1.), 3.);
    float diff = clamp(dot(n, SUN), 0., 1.);
    float brosse = (hasard(vec2(floor(vPlace.x * .6), 7.)) - .5) * .07;
    float tour = fract(atan(vLocal.y, vLocal.z) / 6.2831853);
    float joint = smoothstep(.016, 0., abs(tour - .5)) * .18 * step(abs(n.x), .5);
    if (uKind == 1) c = vec3(.1, .1, .11) + diff * vec3(.34, .33, .34) + lampes * vec3(1., .94, .9) * .75 + bord * .25 + brosse - joint;
    else if (uKind == 6) c = vec3(.2, .16, .08) + diff * vec3(.5, .42, .2) + lampes * vec3(1., .9, .6) * .4 + bord * .15 - joint;
    else c = uTint * (.22 + .65 * diff) + lampes * .22 + bord * .1 - joint * .5;
    c *= .4 + .6 * mare;
  } else if (uKind == 2) {
    float lum = .4 + .6 * clamp(dot(n, SUN), 0., 1.);
    vec2 g = abs(n.x) > .5 ? vPlace.zy : abs(n.y) > .5 ? vPlace.xz : vPlace.xy;
    vec2 r = (fract(g / (uUnit * .11)) - .5) * uUnit * .11;
    float rivet = smoothstep(uUnit * .011, uUnit * .008, length(r));
    c = uTint * lum * (.4 + .8 * mare) + rivet * .1 * lum + (hasard(floor(g * .4)) - .5) * .015;
    c += pow(clamp(dot(n, normalize(SUN + oeil)), 0., 1.), 20.) * .12;
  } else if (uKind == 3) {
    vec2 d = abs(fract(vPlace.xz / (uUnit * .55)) - .5);
    float joint = smoothstep(.485, .5, max(d.x, d.y));
    c = uRoom * 1.25 + vec3(.075, .07, .05) * exp(-dot(sous, sous) * 1.3) - joint * .025;
    loin = max(loin, smoothstep(uUnit * 2.5, uUnit * 7., length(vPlace.xz)));
  } else c = uTint;
  color = vec4(mix(c, uRoom, loin), clamp(length(uEye - vPlace) / uReach, 0., 1.));
}`;

const PLEIN_VS = `#version 300 es
in vec2 aCoin;
void main() { gl_Position = vec4(aCoin, 0., 1.); }`;

/* mise au point, vignettage et grain : tout s'efface quand on arrive de face */
const PLEIN_FS = `#version 300 es
precision highp float;
uniform sampler2D uImage; uniform vec2 uSize; uniform float uFocus, uAperture, uFlat, uTime;
out vec4 color;
void main() {
  vec2 p = gl_FragCoord.xy / uSize;
  vec4 ici = texture(uImage, p);
  float r = clamp(abs(ici.a - uFocus) * uAperture, 0., 16.);
  vec3 c = ici.rgb;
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

const lisse = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/* la caméra passe en douceur par une suite de positions */
export function trajet(cles, t) {
  let n = cles.findIndex((k, i) => i < cles.length - 1 && t <= cles[i + 1].at);
  if (n < 0) n = cles.length - 2;
  const [a, b, c, d] = [cles[Math.max(0, n - 1)], cles[n], cles[n + 1], cles[Math.min(cles.length - 1, n + 2)]];
  const k = Math.max(0, Math.min(1, (t - b.at) / (c.at - b.at)));
  const vec = nom => [0, 1, 2].map(i => lisse(a[nom][i], b[nom][i], c[nom][i], d[nom][i], k));
  return { eye: vec('eye'), target: vec('target'), fov: lisse(a.fov, b.fov, c.fov, d.fov, k), roll: lisse(a.roll, b.roll, c.roll, d.roll, k) };
}

function vue(cam, ratio, pres, fin) {
  const f = 1 / Math.tan(cam.fov / 2), [ex, ey, ez] = cam.eye;
  let z = [ex - cam.target[0], ey - cam.target[1], ez - cam.target[2]];
  const norme = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  z = norme(z);
  const x = norme(croix([Math.sin(cam.roll), Math.cos(cam.roll), 0], z)), y = croix(z, x);
  const pt = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const t = [-pt(x, cam.eye), -pt(y, cam.eye), -pt(z, cam.eye)];
  const A = (fin + pres) / (pres - fin), B = 2 * fin * pres / (pres - fin), lignes = [x, y, z];
  const m = [];
  for (let col = 0; col < 4; col++) {
    const v = col < 3 ? lignes.map(l => l[col]) : t;
    m.push(f / ratio * v[0], f * v[1], A * v[2] + (col === 3 ? B : 0), -v[2]);
  }
  return new Float32Array(m);
}

export function creerPresse(toile) {
  const gl = toile.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) return null;
  const programme = (vs, fs) => {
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
    const lieux = {};
    return { p, u: n => (n in lieux ? lieux[n] : (lieux[n] = gl.getUniformLocation(p, n))) };
  };
  const scene = programme(SCENE_VS, SCENE_FS), plein = programme(PLEIN_VS, PLEIN_FS), points = programme(POINT_VS, POINT_FS);

  /* ── fabriques de formes ── */
  const tampon = (data, plan) => {
    const vao = gl.createVertexArray(), b = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    let pas = 0;
    plan.forEach(([i, n]) => (pas += n));
    let dec = 0;
    for (const [i, n] of plan) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, pas * 4, dec * 4);
      dec += n;
    }
    gl.bindVertexArray(null);
    return { vao, b, n: data.length / pas };
  };
  const forme = data => tampon(data, [[0, 3], [1, 3], [2, 2]]);
  const quad = (d, a, b, c, e, n) => { for (const p of [a, b, c, a, c, e]) d.push(...p, ...n, 0, 0); };
  function boite(d, cx, cy, cz, sx, sy, sz) {
    const x = [cx - sx / 2, cx + sx / 2], y = [cy - sy / 2, cy + sy / 2], z = [cz - sz / 2, cz + sz / 2];
    quad(d, [x[0], y[0], z[1]], [x[1], y[0], z[1]], [x[1], y[1], z[1]], [x[0], y[1], z[1]], [0, 0, 1]);
    quad(d, [x[1], y[0], z[0]], [x[0], y[0], z[0]], [x[0], y[1], z[0]], [x[1], y[1], z[0]], [0, 0, -1]);
    quad(d, [x[1], y[0], z[1]], [x[1], y[0], z[0]], [x[1], y[1], z[0]], [x[1], y[1], z[1]], [1, 0, 0]);
    quad(d, [x[0], y[0], z[0]], [x[0], y[0], z[1]], [x[0], y[1], z[1]], [x[0], y[1], z[0]], [-1, 0, 0]);
    quad(d, [x[0], y[1], z[1]], [x[1], y[1], z[1]], [x[1], y[1], z[0]], [x[0], y[1], z[0]], [0, 1, 0]);
    quad(d, [x[0], y[0], z[0]], [x[1], y[0], z[0]], [x[1], y[0], z[1]], [x[0], y[0], z[1]], [0, -1, 0]);
  }
  /* un disque épais autour de l'axe X ; avec des dents, c'est une roue d'engrenage */
  function disque(d, x, long, rayon, cotes, dents = 0) {
    const r = i => dents && Math.floor(i / 2) % 2 ? rayon * 1.14 : rayon;
    for (let i = 0; i < cotes; i++) {
      const a = i / cotes * Math.PI * 2, b = (i + 1) / cotes * Math.PI * 2, ra = r(i), rb = dents ? r(i) : rayon;
      const p = (ang, ray, px) => [px, Math.sin(ang) * ray, Math.cos(ang) * ray];
      const x0 = x - long / 2, x1 = x + long / 2;
      const na = [0, Math.sin(a), Math.cos(a)], nb = [0, Math.sin(b), Math.cos(b)];
      for (const [pos, nor] of [[p(a, ra, x0), na], [p(a, ra, x1), na], [p(b, rb, x1), nb], [p(a, ra, x0), na], [p(b, rb, x1), nb], [p(b, rb, x0), nb]]) d.push(...pos, ...nor, 0, 0);
      for (const [px, s] of [[x0, -1], [x1, 1]]) for (const q of [[px, 0, 0], p(a, ra, px), p(b, rb, px)]) d.push(...q, s, 0, 0, 0, 0);
      if (dents && r(i) !== r((i + 1) % cotes)) {
        const h = r((i + 1) % cotes), n = [0, Math.cos(b), -Math.sin(b)];
        quad(d, p(b, rb, x0), p(b, rb, x1), p(b, h, x1), p(b, h, x0), n);
      }
    }
  }

  function fabriqueRouleau(piece, W, H, large, sol, olive) {
    const cote = large / 2;
    function rouleau(y, z, ray, opts = {}) {
      const corps = [], moyeu = [], roue = [];
      disque(corps, 0, large + W * .05, ray, 40);
      piece(corps, opts.kind || 1, [0, y, z], { tint: opts.tint, tour: 1 / ray });
      for (const c of [-1, 1]) {
        disque(moyeu, c * (cote + W * .045), W * .03, ray * .42, 24);
        for (let k = 0; k < 6; k++) {
          const a = k / 6 * Math.PI * 2, b = [];
          disque(b, c * (cote + W * .064), W * .008, ray * .07, 8);
          for (let i = 0; i < b.length; i += 8) { b[i + 1] += Math.sin(a) * ray * .29; b[i + 2] += Math.cos(a) * ray * .29; }
          for (const v of b) moyeu.push(v);
        }
      }
      piece(moyeu, 6, [0, y, z], { tour: 1 / ray });
      if (opts.roue) {
        disque(roue, cote + W * .095, W * .018, ray * 1.05, 48, 1);
        disque(roue, cote + W * .11, W * .012, ray * .3, 16);
        piece(roue, opts.roue === 2 ? 1 : 6, [0, y, z], { tour: 1 / ray });
      }
      const bati = [];
      for (const c of [-1, 1]) {
        boite(bati, c * (cote + W * .075), y, z, W * .022, ray * 1.5, ray * 1.5);
        boite(bati, c * (cote + W * .075), (y + sol) / 2, z, W * .018, y - sol, ray * .7);
        boite(bati, c * (cote + W * .075), sol + H * .03, z, W * .06, H * .06, ray * 2);
      }
      piece(bati, 2, [0, 0, 0], { tint: olive });
    }
    return rouleau;
  }

  /* ── la machine, pour une page de W × H ── */
  let pieces = [], bande = null, L = {}, poussiere = null;
  function construire(W, H, marge) {
    for (const p of pieces) { gl.deleteBuffer(p.m.b); gl.deleteVertexArray(p.m.vao); }
    pieces = [];
    const large = W * (1 + 2 * marge), r = H * .11, sol = -H * 1.75;
    const haut = H / 2 + H * .14, pont = haut + r, G = H * 3.4, bas = -H / 2 - H * .34;
    L = { W, H, large, r, pont, G };
    const piece = (data, kind, centre = [0, 0, 0], opts = {}) => pieces.push({ m: forme(data), kind, centre, tint: [1, 1, 1], tour: 0, ...opts });

    /* la bande : descend au fond, court sur le pont, passe le rouleau, tombe face à nous */
    const chemin = [], arc = (n, cy, cz, a0, a1) => { for (let i = 1; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; chemin.push([cy + Math.sin(a) * r, cz + Math.cos(a) * r, Math.sin(a), Math.cos(a)]); } };
    const droit = (n, y0, z0, y1, z1, ny, nz) => { for (let i = 1; i <= n; i++) chemin.push([y0 + (y1 - y0) * i / n, z0 + (z1 - z0) * i / n, ny, nz]); };
    const fond = -G - r;
    chemin.push([pont + r + H * 2.6, fond - r, 0, 1]);
    droit(8, pont + r + H * 2.6, fond - r, pont + r, fond - r, 0, 1);
    /* quart de tour au fond : de la verticale à l'horizontale */
    for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; chemin.push([pont + r - Math.sin(a) * r, fond - r + (1 - Math.cos(a)) * r, Math.sin(a), Math.cos(a)]); }
    droit(60, pont, fond, pont, -r, 1, 0);
    arc(18, haut, -r, Math.PI / 2, 0);
    const avantFace = longueur();
    droit(50, haut, 0, bas, 0, 0, 1);
    arc(18, bas, -r, 0, -Math.PI / 2);
    droit(20, bas - r, -r, bas - r, -H * 1.6, -1, 0);
    function longueur() { let s = 0; for (let i = 1; i < chemin.length; i++) s += Math.hypot(chemin[i][0] - chemin[i - 1][0], chemin[i][1] - chemin[i - 1][1]); return s; }
    L.haut = avantFace + (haut - H / 2); // longueur de bande jusqu'au bord haut de l'écran
    const d = [];
    let s = 0;
    for (let i = 1; i < chemin.length; i++) {
      const [a, b] = [chemin[i - 1], chemin[i]], s0 = s;
      s += Math.hypot(b[0] - a[0], b[1] - a[1]);
      const v = (p, u, long) => [u ? large / 2 : -large / 2, p[0], p[1], 0, p[2], p[3], u, long - L.haut];
      d.push(...v(a, 0, s0), ...v(b, 0, s), ...v(b, 1, s), ...v(a, 0, s0), ...v(b, 1, s), ...v(a, 1, s0));
    }
    bande = forme(d);
    piece([], 0);
    pieces.at(-1).m = bande;

    const olive = [.19, .24, .12], sombre = [.11, .14, .07], rose = [.72, .42, .5], menthe = [.5, .7, .4];
    const cote = large / 2;
    const rouleau = fabriqueRouleau(piece, W, H, large, sol, olive);
    rouleau(haut, -r, r * .985, { roue: 1 });
    rouleau(bas, -r, r * .985, { roue: 1 });
    rouleau(pont + r, fond + .001, r * .98);
    for (let i = 1; i <= 5; i++) rouleau(pont - r * .56, -r - (G - r) * i / 6, r * .55, { roue: i % 2 ? 2 : 0 });
    /* trains d'encrage : caoutchouc rose et vert, de part et d'autre de la bande */
    for (const [z, t1, t2] of [[-G * .42, rose, menthe], [-G * .72, menthe, rose]]) {
      rouleau(pont + r * 2.3, z, r * .9, { kind: 5, tint: t1, roue: 1 });
      rouleau(pont + r * 3.75, z - r * .7, r * .55, { kind: 5, tint: t2 });
      rouleau(pont + r * 4.6, z + r * .15, r * .42, { roue: 2 });
      const arche = [];
      for (const c of [-1, 1]) boite(arche, c * (cote + W * .13), (pont + r * 5.6 + sol) / 2, z, W * .03, pont + r * 5.6 - sol, H * .16);
      boite(arche, 0, pont + r * 5.8, z, large + W * .29, H * .09, H * .16);
      boite(arche, 0, pont + r * 5.25, z + r * .15, large + W * .1, H * .035, H * .07);
      piece(arche, 2, [0, 0, 0], { tint: olive });
      const temoin = [];
      for (let k = -2; k <= 2; k++) boite(temoin, k * W * .045, pont + r * 5.8, z + H * .083, W * .014, H * .018, H * .004);
      piece(temoin, 4, [0, 0, 0], { tint: k2(z) });
    }
    function k2(z) { return z > -G * .5 ? [.74, .9, .64] : [.95, .66, .74]; }
    /* longerons, traverses et garde-corps */
    const long = [];
    for (const c of [-1, 1]) {
      boite(long, c * (cote + W * .1), pont - r * 1.7, -G / 2, W * .02, H * .09, G);
      boite(long, c * (cote + W * .1), sol + H * .5, -G / 2, W * .014, H * .05, G);
      for (let i = 0; i <= 12; i++) boite(long, c * (cote + W * .17), pont - H * .1, -G * i / 12, W * .006, H * .34, W * .006);
      boite(long, c * (cote + W * .17), pont + H * .07, -G / 2, W * .008, H * .012, G);
    }
    for (let i = 0; i <= 4; i++) boite(long, 0, sol + H * .2, -G * i / 4, large + W * .2, H * .05, H * .06);
    piece(long, 2, [0, 0, 0], { tint: sombre });
    /* lampes suspendues */
    const tubes = [], capots = [];
    for (let i = 0; i < 4; i++) {
      const z = -G * (.12 + i * .27), y = pont + H * 1.25;
      boite(tubes, 0, y, z, large * .86, H * .022, H * .05);
      boite(capots, 0, y + H * .038, z, large * .9, H * .05, H * .11);
      for (const c of [-1, 1]) boite(capots, c * large * .36, y + H * .9, z, W * .004, H * 1.7, W * .004);
    }
    piece(tubes, 4, [0, 0, 0], { tint: [1, .95, .93] });
    piece(capots, 2, [0, 0, 0], { tint: sombre });
    /* la pile d'exemplaires et les bobines au sol */
    const piles = [];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9 - k * 2; i++) boite(piles, -(cote + W * .42) + (k % 2) * W * .012, sol + H * .02 + i * H * .03, -H * (.5 + k * .75), W * .24, H * .022, H * .5);
    piece(piles, 4, [0, 0, 0], { tint: [.34, .29, .29] });
    for (let k = 0; k < 2; k++) {
      const bob = [], axe = [];
      disque(bob, 0, W * .3, H * .3, 40);
      piece(bob, 4, [cote + W * .45, sol + H * .3, -H * (.7 + k * .9)], { tint: [.3, .25, .26] });
      disque(axe, 0, W * .32, H * .07, 16);
      piece(axe, 6, [cote + W * .45, sol + H * .3, -H * (.7 + k * .9)]);
    }
    const s0 = [];
    quad(s0, [-W * 9, sol, H * 6], [W * 9, sol, H * 6], [W * 9, sol, -H * 12], [-W * 9, sol, -H * 12], [0, 1, 0]);
    piece(s0, 3);
    const grains = [];
    let g = 7;
    const alea = () => (g = (g * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) grains.push((alea() - .5) * large * 1.8, pont + alea() * H * 1.1, -alea() * G);
    if (poussiere) { gl.deleteBuffer(poussiere.b); gl.deleteVertexArray(poussiere.vao); }
    poussiere = tampon(grains, [[0, 3]]);
    return L;
  }

  /* ── outils communs aux passages et à la fin ── */
  const OLIVE = [.19, .24, .12], SOMBRE = [.11, .14, .07], ROSE_T = [.72, .42, .5], MENTHE_T = [.5, .7, .4];
  function vider() {
    for (const p of pieces) { gl.deleteBuffer(p.m.b); gl.deleteVertexArray(p.m.vao); }
    pieces = [];
    if (poussiere) { gl.deleteBuffer(poussiere.b); gl.deleteVertexArray(poussiere.vao); poussiere = null; }
  }
  const piece = (data, kind, centre = [0, 0, 0], opts = {}) => {
    const p = { m: forme(data), kind, centre, tint: [1, 1, 1], tour: 0, ...opts };
    pieces.push(p);
    return p;
  };
  /* un ruban de papier le long de points [y, z] ; v = longueur parcourue depuis « origine » */
  function ruban(chemin, large, origine) {
    const d = [];
    let s = 0;
    for (let i = 1; i < chemin.length; i++) {
      const [a, b] = [chemin[i - 1], chemin[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1e-6) continue;
      const n = [0, (b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      const v = (p, u, long) => [u ? large / 2 : -large / 2, p[0], p[1], ...n, u, long - origine];
      d.push(...v(a, 0, s), ...v(b, 0, s + l), ...v(b, 1, s + l), ...v(a, 0, s), ...v(b, 1, s + l), ...v(a, 1, s));
      s += l;
    }
    return d;
  }
  function chemins(depart) {
    const c = [depart];
    let s = 0;
    const va = (y, z) => { const d = c[c.length - 1]; s += Math.hypot(y - d[0], z - d[1]); c.push([y, z]); };
    return {
      c, long: () => s,
      droit(y, z) { const [y0, z0] = c[c.length - 1]; for (let i = 1; i <= 30; i++) va(y0 + (y - y0) * i / 30, z0 + (z - z0) * i / 30); },
      arc(cy, cz, r, a0, a1) { for (let i = 1; i <= 18; i++) { const a = a0 + (a1 - a0) * i / 18; va(cy + Math.sin(a) * r, cz + Math.cos(a) * r); } },
    };
  }
  function arche(z, W, large, sol, haut, H, teinte) {
    const b = [], temoins = [];
    for (const c of [-1, 1]) boite(b, c * (large / 2 + W * .14), (haut + sol) / 2, z, W * .03, haut - sol, H * .16);
    boite(b, 0, haut, z, large + W * .31, H * .08, H * .16);
    for (let k = -2; k <= 2; k++) boite(temoins, k * W * .045, haut, z + H * .083, W * .014, H * .018, H * .004);
    piece(b, 2, [0, 0, 0], { tint: OLIVE });
    piece(temoins, 4, [0, 0, 0], { tint: teinte });
  }
  function sol_(W, H, sol) {
    const d = [];
    quad(d, [-W * 9, sol, H * 7], [W * 9, sol, H * 7], [W * 9, sol, -H * 14], [-W * 9, sol, -H * 14], [0, 1, 0]);
    piece(d, 3);
  }
  function grains(W, H, y0, y1) {
    const g = [];
    let n = 11;
    const alea = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 220; i++) g.push((alea() - .5) * W * 2, y0 + alea() * (y1 - y0), (alea() - .7) * H * 3);
    poussiere = tampon(g, [[0, 3]]);
  }

  /* ── un passage : de la page qu'on lit à la suivante, en traversant la machine ── */
  function passage(W, H, marge) {
    vider();
    const large = W * (1 + 2 * marge), r = H * .11, bord = H * .14, f = H * .3;
    const y1 = -H / 2 - bord, p = y1 - 4 * r - H / 2 - bord, sol = p - H * 1.3, fond = -H * 2.4, PI = Math.PI;
    const t = chemins([H * 2.6, 0]);
    t.droit(H / 2, 0);
    const s1 = t.long();
    t.droit(y1, 0);
    /* sous le premier rouleau, vers le fond, demi-tour, retour vers nous, puis nouvelle chute */
    for (let i = 1; i <= 16; i++) { const a = i / 16 * PI / 2; t.droit(y1 - Math.sin(a) * r, -r + Math.cos(a) * r); }
    t.droit(y1 - r, fond);
    for (let i = 1; i <= 24; i++) { const a = i / 24 * PI; t.droit(y1 - 2 * r + Math.cos(a) * r, fond - Math.sin(a) * r); }
    t.droit(y1 - 3 * r, f - r);
    for (let i = 1; i <= 16; i++) { const a = i / 16 * PI / 2; t.droit(y1 - 4 * r + Math.cos(a) * r, f - r + Math.sin(a) * r); }
    t.droit(p + H / 2, f);
    const s2 = t.long();
    t.droit(p - H / 2 - bord, f);
    for (let i = 1; i <= 16; i++) { const a = i / 16 * PI / 2; t.droit(p - H / 2 - bord - Math.sin(a) * r, f - r + Math.cos(a) * r); }
    t.droit(p - H / 2 - bord - r, fond);
    piece(ruban(t.c, large, s1), 0);
    bande = pieces.at(-1).m;

    const rouleau = fabriqueRouleau(piece, W, H, large, sol, OLIVE);
    rouleau(y1, -r, r * .985, { roue: 1 });
    rouleau(y1 - 2 * r, fond, r * .97, { roue: 2 });
    rouleau(y1 - 4 * r, f - r, r * .985, { roue: 1 });
    rouleau(p - H / 2 - bord, f - r, r * .985);
    for (let i = 1; i <= 3; i++) {
      rouleau(y1 + r * .05, -r + (fond + r) * i / 4, r * .5, { roue: i % 2 ? 2 : 0 });
      rouleau(y1 - 3.55 * r, -r + (fond + r) * i / 4, r * .45);
    }
    for (const [z, t1, t2] of [[fond * .38, ROSE_T, MENTHE_T], [fond * .72, MENTHE_T, ROSE_T]]) {
      rouleau(y1 + r * 2.2, z, r * .9, { kind: 5, tint: t1, roue: 1 });
      rouleau(y1 + r * 3.6, z - r * .7, r * .55, { kind: 5, tint: t2 });
      arche(z, W, large, sol, y1 + r * 5.4, H, t1 === ROSE_T ? [.95, .66, .74] : [.74, .9, .64]);
    }
    arche(f - H * .55, W, large, sol, y1 - r * .4, H, [.74, .9, .64]);
    const long = [];
    for (const c of [-1, 1]) for (const y of [y1 - 2 * r, p - H * .2]) boite(long, c * (large / 2 + W * .12), y, fond / 2, W * .02, H * .06, -fond);
    piece(long, 2, [0, 0, 0], { tint: SOMBRE });
    const tubes = [];
    for (const [y, z] of [[y1 + H * .9, fond * .3], [p + H * .55, fond * .25 + f], [y1 + H * .9, fond * .85]]) boite(tubes, 0, y, z, large * .8, H * .02, H * .05);
    piece(tubes, 4, [0, 0, 0], { tint: [1, .95, .93] });
    sol_(W, H, sol);
    grains(W, H, p, H * .6);
    L = { W, H, large, r };
    return { s1, s2, y: p, z: f };
  }

  /* ── le bout de la presse : couper, plier, empiler ── */
  let feuilleP = null;
  const RANGS = 48;
  function fin(W, H, marge, periodeH) {
    vider();
    const large = W * (1 + 2 * marge), r = H * .11, bord = H * .14, sol = -H * 2, tapisY = -H * 1.05, tapisZ = H * .25, PI = Math.PI;
    /* la bande qui arrive d'en haut s'arrête à la coupe */
    const t = chemins([H * 2.8, -H * .9]);
    t.droit(H * 1.35, 0);
    t.droit(H / 2, 0);
    const arrivee = piece(ruban(t.c, large, t.long()), 0, [0, 0, 0], { fixe: true });
    feuilleP = piece(new Array(RANGS * 6 * 8).fill(0), 0, [0, 0, 0], { fixe: true, loose: 1 });
    const rouleau = fabriqueRouleau(piece, W, H, large, sol, OLIVE);
    /* le cylindre à couteaux, puis les rouleaux plieurs */
    rouleau(H / 2 + bord + r * 1.1, -r * 1.3, r, { roue: 1 });
    rouleau(H / 2 + bord + r * 1.1, r * 1.5, r * .8, { kind: 6, roue: 2 });
    const lames = [];
    disque(lames, 0, large * 1.01, r * 1.04, 48, 1);
    piece(lames, 1, [0, H / 2 + bord + r * 3.4, -r * 1.3], { tour: 1 / r });
    rouleau(-H / 2 - bord * 1.6, -r * 2.2, r * .7, { kind: 5, tint: ROSE_T, roue: 1 });
    rouleau(-H / 2 - bord * 1.6, -r * 4.4, r * .7, { kind: 5, tint: MENTHE_T });
    arche(-H * .75, W, large, sol, H * 1.1, H, [.95, .66, .74]);
    /* le tapis de sortie et les exemplaires déjà pliés */
    const tapis = [], patins = [];
    boite(tapis, 0, tapisY - H * .07, -H * .9, large * 1.12, H * .1, H * 3.2);
    for (const c of [-1, 1]) for (const z of [H * .6, -H * .9, -H * 2.3]) boite(patins, c * large * .53, (tapisY + sol) / 2, z, W * .025, tapisY - sol, H * .08);
    piece(tapis, 2, [0, 0, 0], { tint: SOMBRE });
    piece(patins, 2, [0, 0, 0], { tint: OLIVE });
    for (let i = 1; i <= 8; i++) rouleau(tapisY - H * .14, H * .65 - i * H * .38, r * .42);
    for (let i = 1; i <= 3; i++) {
      const z = tapisZ - i * H * .66, y = tapisY + H * .012 * (4 - i), d = [], tranche = [];
      const v = (x, dz, u, w) => [x, y, z + dz, 0, 1, 0, u, w];
      const x = large / 2, h = H / 4;
      d.push(...v(-x, -h, 0, 0), ...v(-x, h, 0, H / 2), ...v(x, h, 1, H / 2), ...v(-x, -h, 0, 0), ...v(x, h, 1, H / 2), ...v(x, -h, 1, 0));
      piece(d, 0, [0, 0, 0], { fixe: true });
      boite(tranche, 0, (y + tapisY) / 2 - H * .002, z, large * .998, y - tapisY - H * .006, H / 2 * .996);
      piece(tranche, 4, [0, 0, 0], { tint: [.55, .47, .49] });
    }
    sol_(W, H, sol);
    grains(W, H, tapisY, H);
    bande = arrivee.m;
    L = { W, H, large, r, tapisY, tapisZ };
    return { y: tapisY, z: tapisZ };
  }

  const pas01 = (a, b, k) => { const t = Math.max(0, Math.min(1, (k - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* k de 0 à 1 : la feuille se détache, sa moitié basse passe derrière, elle se couche sur le tapis */
  function plier(k) {
    const { H, large, tapisY, tapisZ } = L;
    const chute = pas01(.1, .28, k), pli = pas01(.28, .56, k) * Math.PI * .994, pose = pas01(.54, .9, k), a = pose * Math.PI / 2;
    const milieu = H / 4 * pli / Math.PI; // le centre de la partie visible remonte pendant le pliage
    const cible = [tapisY + H * .05, tapisZ];
    const cy = (-chute * H * .12 + H / 4 * (pli / Math.PI)) * (1 - pose) + cible[0] * pose;
    const cz = cible[1] * pose;
    const point = (v, u) => {
      let y = H / 2 - v * H, z = 0; // repère de la feuille, avant de la coucher
      if (y < 0) { z = Math.sin(pli) * y - H * .004 * pli; y = Math.cos(pli) * y; }
      const ly = y - milieu;
      return [(u - .5) * large, cy + ly * Math.cos(a) + z * Math.sin(a), cz - ly * Math.sin(a) + z * Math.cos(a)];
    };
    const d = [];
    for (let i = 0; i < RANGS; i++) {
      const v0 = i / RANGS, v1 = (i + 1) / RANGS;
      const q = [[v0, 0], [v1, 0], [v1, 1], [v0, 0], [v1, 1], [v0, 1]];
      const [A, B, C] = [point(v0, 0), point(v1, 0), point(v1, 1)];
      const e1 = B.map((x, j) => x - A[j]), e2 = C.map((x, j) => x - A[j]);
      const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const l = Math.hypot(...n) || 1;
      for (const [v, u] of q) d.push(...point(v, u), n[0] / l, n[1] / l, n[2] / l, u, v * H);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, feuilleP.m.b);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(d));
  }

  /* ── la plaque : l'image imprimée sur la bande ── */
  const plaque = gl.createTexture();
  let periode = 1;
  function imprimer(image, hauteur) {
    periode = hauteur;
    gl.bindTexture(gl.TEXTURE_2D, plaque);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 16);
  }

  /* ── les cadres de rendu ── */
  const coins = tampon([-1, -1, 3, -1, -1, 3], [[0, 2]]);
  const multi = gl.createFramebuffer(), simple = gl.createFramebuffer(), couleur = gl.createRenderbuffer(), profondeur = gl.createRenderbuffer(), image = gl.createTexture();
  const echantillons = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
  let tw = 0, th = 0;
  function taille(w, h, dpr) {
    tw = Math.round(w * dpr); th = Math.round(h * dpr);
    toile.width = tw; toile.height = th;
    for (const [rb, format] of [[couleur, gl.RGBA8], [profondeur, gl.DEPTH_COMPONENT24]]) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, echantillons, format, tw, th);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, multi);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, couleur);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, profondeur);
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, simple);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, image, 0);
  }

  /* etat : cam, course (px de papier encore à passer), vitesse (px/s), plat (0..1), temps */
  function dessiner(etat) {
    const { cam, course = 0, vitesse = 0, plat = 0, temps = 0 } = etat;
    const room = [.063, .082, .043], portee = L.H * 12;
    const m = vue(cam, tw / th, L.H * .04, L.H * 40);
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
    gl.uniform1f(scene.u('uPeriod'), periode);
    const flou = Math.min(.09, Math.abs(vitesse) * .022 / periode);
    gl.uniform1f(scene.u('uFlat'), plat);
    gl.uniform1f(scene.u('uReach'), portee);
    gl.uniform1f(scene.u('uUnit'), L.H);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, plaque);
    gl.uniform1i(scene.u('uPlate'), 0);
    for (const p of pieces) {
      gl.uniform1i(scene.u('uKind'), p.kind);
      gl.uniform3fv(scene.u('uCentre'), p.centre);
      gl.uniform3fv(scene.u('uTint'), p.tint || [1, 1, 1]);
      gl.uniform1f(scene.u('uAngle'), -course * p.tour);
      gl.uniform1i(scene.u('uLoose'), p.loose || 0);
      gl.uniform1f(scene.u('uShift'), p.fixe ? 0 : course);
      gl.uniform1f(scene.u('uSmear'), p.fixe ? 0 : flou);
      gl.bindVertexArray(p.m.vao);
      gl.drawArrays(gl.TRIANGLES, 0, p.m.n);
    }
    if (plat < 1 && poussiere) {
      gl.useProgram(points.p);
      gl.uniformMatrix4fv(points.u('uView'), false, m);
      gl.uniform1f(points.u('uTime'), temps);
      gl.uniform1f(points.u('uUnit'), L.H);
      gl.uniform1f(points.u('uFlat'), plat);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ZERO, gl.ONE);
      gl.depthMask(false);
      gl.bindVertexArray(poussiere.vao);
      gl.drawArrays(gl.POINTS, 0, poussiere.n);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, multi);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, simple);
    gl.blitFramebuffer(0, 0, tw, th, 0, 0, tw, th, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(plein.p);
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.uniform1i(plein.u('uImage'), 0);
    gl.uniform2f(plein.u('uSize'), tw, th);
    const d = Math.hypot(...cam.eye.map((v, i) => v - cam.target[i]));
    gl.uniform1f(plein.u('uFocus'), Math.min(1, d * .75 / portee));
    gl.uniform1f(plein.u('uAperture'), (1 - plat) * th * .045);
    gl.uniform1f(plein.u('uFlat'), plat);
    gl.uniform1f(plein.u('uTime'), temps % 7);
    gl.bindVertexArray(coins.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const liberer = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  return { construire, passage, fin, plier, imprimer, taille, dessiner, liberer, max: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
}

/* les positions de caméra autour d'une page de W × H vue de face avec l'angle FOV */
export const FOV = 30 * Math.PI / 180;
export function cles(W, H) {
  const c = H / 2 / Math.tan(FOV / 2), pont = H * .75, G = H * 3.4, l = Math.max(W, H * .9), deg = Math.PI / 180;
  return [
    { at: 0, eye: [W * .16, pont + H * .1, -G * .1], target: [-W * .06, pont + H * .08, -G * .8], fov: 58 * deg, roll: -.11 },
    { at: .24, eye: [W * .34, pont + H * .42, -G * .02], target: [-W * .08, pont, -G * .55], fov: 52 * deg, roll: -.03 },
    { at: .5, eye: [-l * .82, pont + H * .72, H * 1.75], target: [0, H * .34, -G * .2], fov: 42 * deg, roll: .05 },
    { at: .8, eye: [-l * .2, H * .28, c * 1.2], target: [0, H * .04, 0], fov: 32 * deg, roll: .008 },
    { at: 1, eye: [0, 0, c], target: [0, 0, 0], fov: FOV, roll: 0 },
  ];
}
