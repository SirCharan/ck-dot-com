export const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

// One pass, two worlds. Outside the lens: the Mandelbrot exterior distance
// estimate d(c). Inside the lens: the Julia set J(c0) distance estimate, c0
// being the point under the pointer. Both go through the same loop and the
// same cartographic line code.
//
// Lines are level sets of L = ln d at multiples of ln(R). Because the line
// distance and the line spacing are measured with the screen derivative of L,
// every line has the same weight in pixels, and any line pair closer than
// ~2px fades out instead of aliasing.
export const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uScale;
uniform float uRot;
uniform float uIter;
uniform float uReveal;
uniform float uRedF;      // continuous level index of the vermilion contour
uniform float uPx;        // device px per css px
uniform vec3 uInk;
uniform vec3 uRed;
uniform vec3 uPaper;      // lens disc
uniform vec4 uMask;       // text block rect, device px, y up: x0 y0 x1 y1
uniform float uMaskFall;  // device px
uniform vec2 uFade;       // x: mask floor, y: bottom fade height (0..1)
uniform vec4 uLens;       // cx cy radius alpha (device px, y up)
uniform vec2 uJulia;
out vec4 outColor;

const float LNR = 0.33647;   // ln 1.4: one contour per x1.4 of distance
const float INDEX_EVERY = 5.0;

float cover(float halfW, float dist) {
  return clamp(halfW + 0.5 - dist, 0.0, 1.0);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 n = frag / uRes;
  vec2 lp = frag - uLens.xy;
  float lr = length(lp);
  bool lens = uLens.w > 0.004 && lr < uLens.z;

  vec2 c, z, dz;
  float pxC, lim;
  float mandel = 1.0;
  if (lens) {
    z = lp / uLens.z * 1.7;
    c = uJulia;
    dz = vec2(1.0, 0.0);
    pxC = 1.7 / uLens.z;
    lim = min(uIter, 130.0);
    mandel = 0.0;
  } else {
    vec2 p = (frag - 0.5 * uRes) / uRes.y * 2.0;
    float cr = cos(uRot), sr = sin(uRot);
    p = vec2(cr * p.x - sr * p.y, sr * p.x + cr * p.y);
    c = uCenter + p * uScale;
    z = vec2(0.0);
    dz = vec2(0.0);
    pxC = 2.0 * uScale / uRes.y;
    lim = uIter;
  }

  float inside = 0.0;
  float d = 1.0;
  if (!lens) {
    float xm = c.x - 0.25;
    float q = xm * xm + c.y * c.y;
    if (q * (q + xm) < 0.25 * c.y * c.y || (c.x + 1.0) * (c.x + 1.0) + c.y * c.y < 0.0625) inside = 1.0;
  }
  if (inside < 0.5) {
    bool esc = false;
    vec2 zs = vec2(1.0e9);   // Brent cycle check: interior points stop early
    for (int k = 0; k < 512; k++) {
      if (float(k) >= lim) break;
      dz = 2.0 * vec2(z.x * dz.x - z.y * dz.y, z.x * dz.y + z.y * dz.x) + vec2(mandel, 0.0);
      z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
      float m = dot(z, z);
      if (m > 1.0e5) {
        float r = sqrt(m);
        d = 0.5 * r * log(r) / max(length(dz), 1.0e-30);
        esc = true;
        break;
      }
      if ((k & (k - 1)) == 0) {
        zs = z;
      } else {
        vec2 e = z - zs;
        if (dot(e, e) < 1.0e-13) break;
      }
    }
    if (!esc) inside = 1.0;
  }

  float L = inside > 0.5 ? -18.0 : log(max(d, 1.0e-12));
  float g = max(length(vec2(dFdx(L), dFdy(L))), 1.0e-4);   // dL per device px
  float f = L / LNR;
  float k = floor(f + 0.5);
  float dpx = abs(L - k * LNR) / g;                        // px to nearest contour
  float spacing = LNR / g / uPx;                           // css px between contours
  float idx = 1.0 - step(0.5, mod(k, INDEX_EVERY));
  float rw = 1.0 - smoothstep(0.34, 0.5, abs(k - uRedF));
  if (lens) rw = 0.0;

  // Coast: the exterior distance, measured to the set itself.
  float D = exp(L) / pxC;
  // Draw the coast as the 1.5px offset of the set, so filaments thinner than
  // ~3px generalise into the tint instead of clotting into black.
  float coastC = 1.5 * uPx;
  float coastA = (1.0 - inside) * cover(0.5 * uPx, abs(D - coastC));
  float filled = max(inside, 1.0 - smoothstep(coastC - 0.5, coastC + 0.5, D));

  float hw = mix(mix(0.45, 0.8, idx), 1.05, rw) * uPx;
  float calm = mix(smoothstep(1.8, 3.6, spacing), smoothstep(1.8, 3.6, spacing * INDEX_EVERY), max(idx, rw));
  float lineA = mix(0.7, 0.95, max(idx, rw)) * cover(hw, dpx) * calm * (1.0 - filled);

  // Ink in, coarse to fine, from the right where the detail lives.
  float rv = clamp(uReveal * 1.25 - 0.25 * (1.0 - n.x), 0.0, 1.0);
  float stage = mix(smoothstep(0.35, 0.95, rv), smoothstep(0.05, 0.45, rv), max(idx, rw));
  lineA *= stage;
  coastA *= smoothstep(0.0, 0.25, rv);
  float tintA = filled * 0.04 * smoothstep(0.0, 0.3, rv);

  float a = max(lineA, coastA);
  vec3 col = mix(uInk, uRed, rw * step(coastA, lineA));
  a = max(a, tintA);

  if (lens) {
    float rim = smoothstep(uLens.z, uLens.z - 14.0 * uPx, lr);
    a *= rim;
    vec3 rgb = (uPaper * (1.0 - a) + uInk * a) * uLens.w;
    outColor = vec4(rgb, uLens.w);
  } else {
    // Soft exclusion behind the headline block, fade to paper at the bottom.
    vec2 q2 = abs(frag - 0.5 * (uMask.xy + uMask.zw)) - 0.5 * (uMask.zw - uMask.xy);
    float md = length(max(q2, 0.0));
    float m = mix(uFade.x, 1.0, smoothstep(0.0, uMaskFall, md));
    m *= smoothstep(0.0, uFade.y, n.y);
    // the paper tint is not masked, so it never forms a halo around the text
    a = max(max(lineA, coastA) * m, tintA * mix(0.5, 1.0, m) * smoothstep(0.0, uFade.y, n.y));
    outColor = vec4(col * a, a);
  }

  // Lens ring, the one deliberate vermilion mark on the lens.
  float ringD = abs(lr - uLens.z);
  float ringA = uLens.w * cover(0.6 * uPx, ringD);
  outColor = outColor * (1.0 - ringA) + vec4(uRed * ringA, ringA);
}`;
