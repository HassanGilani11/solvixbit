/**
 * Silk surface shader: a single full-screen pass.
 * A height field of long satin folds is lit like woven fabric (soft diffuse,
 * a narrow anisotropic blue sheen, a faint thread weave). The cursor presses a
 * damped dent into it. Shared by the live canvas and the still/OG generator.
 */

export const SILK_VERTEX = /* glsl */ `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const SILK_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;

uniform vec2  uRes;      // drawing-buffer size in px
uniform float uTime;     // seconds
uniform vec2  uPointer;  // pointer in fold space
uniform float uPress;    // 0..1 dent strength
uniform float uIntro;    // 0..1 entrance
uniform float uCalm;     // 0 = hero composition, 1 = calm contact sheet
uniform float uWeave;    // weave texture strength (0 on low resolution)
uniform vec3  uRipple;   // xy = click point in fold space, z = seconds since click (<0 = none)
uniform float uHover;    // 0..1 pointer presence (drives the cursor light)

out vec4 outColor;

float folds(vec2 p) {
  float t = uTime * 0.15;
  float amp = mix(1.0, 0.6, uCalm);
  // Long diagonal satin folds, warped so they drape rather than repeat.
  vec2 q = p;
  q += 0.35 * vec2(sin(p.y * 1.3 + t * 1.1), sin(p.x * 0.9 - t * 0.9));
  float f = 0.0;
  f += 0.60 * sin(q.x * 2.1 + q.y * 1.15 + t * 1.4);
  f += 0.32 * sin(q.x * -1.2 + q.y * 2.6 - t * 1.2 + 1.4);
  f += 0.14 * sin((q.x * 0.7 + q.y) * 4.6 + t * 2.0);
  f *= amp;
  // Cursor presses a soft dent into the fabric.
  vec2 d = p - uPointer;
  f -= uPress * 1.0 * exp(-dot(d, d) * 4.0);
  // A click sends a ripple through the weave that fades as it travels.
  if (uRipple.z >= 0.0) {
    float rd = length(p - uRipple.xy);
    float age = uRipple.z;
    float front = rd - age * 1.6;
    f += 0.28 * sin(front * 11.0) * exp(-front * front * 6.0) * exp(-age * 1.1) * exp(-rd * 0.35);
  }
  return f;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.3;

  // Gentle settle during the entrance: folds start stretched and relax.
  p.y += (1.0 - uIntro) * 0.35 * sin(p.x * 0.8);

  float e = 0.01;
  float hx = folds(p + vec2(e, 0.0)) - folds(p - vec2(e, 0.0));
  float hy = folds(p + vec2(0.0, e)) - folds(p - vec2(0.0, e));
  vec3 n = normalize(vec3(-hx / (2.0 * e), -hy / (2.0 * e), 1.35));

  vec3 L = normalize(vec3(-0.38, 0.52, 0.76));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  float ndl = dot(n, L);
  float ndh = max(dot(n, H), 0.0);
  float diff = pow(max(ndl, 0.0), 1.4);
  float wrap = max((ndl + 0.4) / 1.4, 0.0);   // soft fill so shadows aren't flat black
  // Satin: a broad soft sheen with a crisp pearl core along fold crests.
  float sheen = pow(ndh, 6.0);
  float spec = pow(ndh, 38.0);
  // Cavity: troughs fall into shadow, crests catch the light.
  float h0 = folds(p);
  float cavity = 0.55 + 0.45 * smoothstep(-0.9, 0.9, h0);

  // Fine weave, in screen pixels so it stays crisp.
  vec2 fp = gl_FragCoord.xy;
  float weave = 0.5 + 0.5 * sin((fp.x + fp.y) * 1.35) * sin((fp.x - fp.y) * 1.35);

  vec3 ink   = vec3(0.020, 0.027, 0.051);   // #05070D
  vec3 deep  = vec3(0.050, 0.095, 0.230);
  vec3 blue  = vec3(0.349, 0.545, 1.000);   // #598BFF
  vec3 pearl = vec3(0.88, 0.92, 1.0);

  vec3 col = ink + (deep * wrap * 1.0 + blue * diff * 0.18) * cavity;
  col += blue * sheen * 0.6 * cavity;
  col += pearl * spec * 0.32;
  col *= 1.0 + (weave - 0.5) * 0.06 * uWeave;

  // Cursor light: a soft blue pool and a brighter core that follow the pointer.
  vec2 dp = p - uPointer;
  float pool = exp(-dot(dp, dp) * 2.2);
  float core = exp(-dot(dp, dp) * 14.0);
  col += uHover * (blue * pool * 0.16 + blue * sheen * pool * 0.55 + pearl * core * 0.05);

  // Composition. Hero: brightest folds on the right two-thirds, quieter where the
  // headline sits (bottom-left) so text stays readable. Calm: centred glow.
  float heroMask = smoothstep(-0.05, 0.75, uv.x) * (0.55 + 0.45 * smoothstep(0.0, 0.7, uv.y));
  heroMask = max(heroMask, 0.22);
  vec2 c = uv - vec2(0.5, 0.55);
  float calmMask = 0.25 + 0.75 * exp(-dot(c * vec2(1.1, 1.6), c * vec2(1.1, 1.6)) * 3.2);
  col = mix(ink, col, mix(heroMask, calmMask, uCalm));

  // Vignette and entrance fade.
  float vig = smoothstep(1.25, 0.25, length((uv - 0.5) * vec2(aspect * 0.85, 1.0)));
  col = mix(ink, col, vig);
  col = mix(ink, col, smoothstep(0.0, 1.0, uIntro));

  outColor = vec4(col, 1.0);
}
`;
