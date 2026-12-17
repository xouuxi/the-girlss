export const SCENE_VS = `#version 300 es
in vec3 aPos; in vec3 aNor; in vec2 aUV;
uniform mat4 uView; uniform vec3 uCenter; uniform float uAngle;
out vec3 vWorld; out vec3 vNor; out vec2 vUV; out vec3 vLocal;
void main() {
  float c = cos(uAngle), s = sin(uAngle);
  mat3 r = mat3(1., 0., 0., 0., c, s, 0., -s, c);
  vWorld = uCenter + r * aPos; vNor = r * aNor; vUV = aUV; vLocal = aPos;
  gl_Position = uView * vec4(vWorld, 1.);
}`;

export const SCENE_FS = `#version 300 es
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

export const POST_VS = `#version 300 es
in vec2 aCorner;
void main() { gl_Position = vec4(aCorner, 0., 1.); }`;

/* depth of field, vignette and grain: all fade out when we arrive head-on */
export const POST_FS = `#version 300 es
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

export const POINT_VS = `#version 300 es
in vec3 aPos; uniform mat4 uView; uniform float uTime, uUnit;
void main() {
  vec3 p = aPos;
  p.y += sin(uTime * .25 + aPos.x * .02) * uUnit * .05;
  p.x += cos(uTime * .18 + aPos.z * .01) * uUnit * .05;
  gl_Position = uView * vec4(p, 1.);
  gl_PointSize = clamp(uUnit * 3.2 / gl_Position.w, 1., 4.);
}`;
export const POINT_FS = `#version 300 es
precision highp float; uniform float uFlat; out vec4 color;
void main() { color = vec4(1., .9, .86, .22 * (1. - uFlat)); }`;
