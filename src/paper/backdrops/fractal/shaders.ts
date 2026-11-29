export const VERT = `#version 300 es
void main() {
  // One oversized triangle covering the viewport, no buffers needed.
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

// Escape-time field -> smooth iteration count nu -> v = K*ln(nu+1) so bands
// thin out far from the set and never collapse into moire. Lines are the
// integer levels of v, anti-aliased with fwidth(v) (screen-space band rate).
export const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uScale;
uniform float uRot;
uniform float uIter;
uniform float uRedV;
uniform vec3 uInk;
uniform vec3 uRed;
uniform vec2 uTextR;
out vec4 outColor;

const float K = 7.0;

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 n = frag / uRes;
  vec2 p = (frag - 0.5 * uRes) / uRes.y * 2.0;
  float cr = cos(uRot), sr = sin(uRot);
  p = vec2(cr * p.x - sr * p.y, sr * p.x + cr * p.y);
  vec2 c = uCenter + p * uScale;

  float inside = 0.0;
  float nu = 0.0;
  float xm = c.x - 0.25;
  float q = xm * xm + c.y * c.y;
  if (q * (q + xm) < 0.25 * c.y * c.y || (c.x + 1.0) * (c.x + 1.0) + c.y * c.y < 0.0625) {
    inside = 1.0;
  } else {
    vec2 z = vec2(0.0);
    bool esc = false;
    for (int k = 0; k < 512; k++) {
      if (float(k) >= uIter) break;
      z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
      float d = dot(z, z);
      if (d > 65536.0) {
        esc = true;
        nu = float(k) + 1.0 - log2(0.5 * log2(d));
        break;
      }
    }
    if (!esc) inside = 1.0;
  }

  float v = mix(log(max(nu, 0.0) + 1.0) * K, 0.0, inside);
  float fw = max(fwidth(v), 1e-4);

  float k = floor(v + 0.5);
  float dpx = abs(v - k) / fw;
  float idx = 1.0 - step(0.5, mod(k, 5.0));      // every 5th line is an index contour
  float hw = mix(0.4, 0.75, idx);
  float inkA = mix(0.6, 0.92, idx) * clamp(hw + 0.5 - dpx, 0.0, 1.0);
  float redA = clamp(0.95 + 0.5 - abs(v - uRedV) / fw, 0.0, 1.0);

  // Lines packed tighter than ~2px fade out instead of aliasing.
  float calm = 1.0 - smoothstep(0.3, 0.65, fw);
  float live = (1.0 - inside) * calm;
  inkA *= live;
  redA *= live;

  // Fade toward the bottom edge and behind the headline.
  float m = smoothstep(0.0, 0.5, n.y);
  float d = length((n - vec2(0.3, 0.52)) / uTextR);
  m *= mix(0.1, 1.0, smoothstep(0.55, 1.15, d));
  inkA *= m;
  redA *= m;

  float a = inkA * (1.0 - redA) + redA;
  vec3 rgb = uInk * inkA * (1.0 - redA) + uRed * redA;
  outColor = vec4(rgb, a);   // premultiplied; paper ground shows through
}`;
