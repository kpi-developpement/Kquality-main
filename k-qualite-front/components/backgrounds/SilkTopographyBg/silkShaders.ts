/**
 * GLSL du fond « soie topographique » : un seul quad plein écran (2 triangles, 1 draw call).
 * Le relief est procédural (bruit fractal) ; les courbes de niveau sont tracées à l'antialiasing
 * analytique (fwidth) : aucune texture, aucune passe de post-traitement.
 */

export const SILK_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const SILK_FRAGMENT = /* glsl */ `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseEnergy;
uniform float uScroll;
uniform float uCalm;

varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

// Trait antialiasé d'épaisseur ~1px autour de chaque entier de v.
float contour(float v, float width) {
  float fw = max(fwidth(v), 1e-4);
  float d = abs(fract(v - 0.5) - 0.5) / fw;
  return 1.0 - clamp(d / width, 0.0, 1.0);
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y);

  // Fausse perspective : le haut de l'écran s'éloigne, le défilement avance dans le relief.
  float depth = 1.0 / (0.42 + vUv.y * 0.95);
  vec2 q = vec2(p.x * depth * 0.9, depth * 1.35 + uScroll * 1.1);

  float t = uTime * 0.035;
  float h = fbm(q * 1.45 + vec2(t, -t * 0.55));
  h += 0.11 * sin(q.x * 1.7 + q.y * 0.6 + uTime * 0.18);
  h += 0.025 * sin(uTime * 0.22);                       // respiration lente

  // Ondulation magnétique sous le curseur (pondérée, sans rebond).
  vec2 m = vec2((uMouse.x - 0.5) * aspect, uMouse.y);
  float d = distance(p, m);
  float falloff = exp(-d * d * 7.5);
  h += falloff * sin(d * 24.0 - uTime * 1.4) * 0.045 * uMouseEnergy * (1.0 - 0.6 * uCalm);

  float v = h * 26.0;
  float minor = contour(v, 1.1);
  float major = contour(v / 5.0, 1.4);

  // Ivoire soyeux : léger modelé à partir de la pente du relief.
  vec3 ivoryLow = vec3(0.984, 0.973, 0.948);
  vec3 ivoryHigh = vec3(0.961, 0.941, 0.902);
  vec3 col = mix(ivoryLow, ivoryHigh, smoothstep(0.0, 1.0, vUv.y * 0.7 + h * 0.4));
  float slope = (dFdx(h) - dFdy(h)) * 55.0;
  col += vec3(0.010, 0.008, 0.004) * clamp(slope, -1.0, 1.0);

  // Lignes champagne : très douces, plus présentes près du curseur.
  float glow = falloff * (0.35 + 0.65 * uMouseEnergy);
  float haze = 1.0 - smoothstep(0.55, 1.0, vUv.y) * 0.65;
  float lineAlpha = (minor * 0.11 + major * 0.2) * haze + (minor + major) * glow * 0.22;
  vec3 gold = mix(vec3(0.776, 0.627, 0.353), vec3(0.890, 0.749, 0.463), glow);
  col = mix(col, gold, clamp(lineAlpha, 0.0, 0.5));

  // Halo chaud très discret autour du pointeur.
  col += vec3(0.020, 0.014, 0.004) * glow;

  gl_FragColor = vec4(col, 1.0);
}
`;

export const DUST_VERTEX = /* glsl */ `
attribute float aSeed;
attribute float aSize;
attribute float aDepth;
uniform float uTime;
uniform vec2 uParallax;
uniform float uScroll;
uniform float uDpr;
varying float vAlpha;

void main() {
  vec2 pos = position.xy;
  float drift = uTime * (0.006 + aSeed * 0.01);
  pos.y = mod(pos.y + 1.0 + drift + uScroll * aDepth * 0.6, 2.2) - 1.1;
  pos.x += sin(uTime * 0.15 + aSeed * 12.0) * 0.02;
  pos += uParallax * aDepth * 0.05;
  vAlpha = 0.25 + 0.45 * (0.5 + 0.5 * sin(uTime * 0.6 + aSeed * 30.0));
  gl_Position = vec4(pos, 0.0, 1.0);
  gl_PointSize = aSize * uDpr;
}
`;

export const DUST_FRAGMENT = /* glsl */ `
precision mediump float;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  float a = smoothstep(0.5, 0.0, r);
  gl_FragColor = vec4(0.82, 0.66, 0.38, a * vAlpha * 0.55);
}
`;
