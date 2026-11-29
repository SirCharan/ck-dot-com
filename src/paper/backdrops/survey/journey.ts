/**
 * The survey route: four stops, eased camera moves between them.
 * Everything stays above ~1e-6 c-units per pixel, inside float32.
 *
 * S is the half-height of the view in the complex plane for a landscape
 * (1.6:1) viewport; narrower viewports widen S so the same width is shown.
 * (ax, ay) is where the stop's centre sits on screen: ax as a fraction of
 * half-width, ay in half-heights (y up).
 */
export type Stop = {
  name: string;
  c: [number, number];
  S: number;
  rot: number;
  ax: number;
  ay: number;
  /** vertical anchor on portrait screens, where the text block owns the middle */
  pay: number;
};

export const STOPS: Stop[] = [
  { name: "whole set", pay: 0.55, c: [-0.6, 0.0], S: 1.4, rot: 0, ax: 0.4, ay: 0.0 },
  { name: "seahorse valley", pay: -0.55, c: [-0.7436, 0.1318], S: 0.02, rot: -0.3, ax: 0.42, ay: 0.0 },
  { name: "spiral", pay: 0.5, c: [-0.74529, 0.11307], S: 0.006, rot: 0.0, ax: 0.42, ay: 0.0 },
  { name: "mini mandelbrot", pay: -0.55, c: [-1.7549, 0.0], S: 0.045, rot: 0, ax: 0.42, ay: 0.0 },
];

export type Cam = {
  cx: number; // value at screen centre
  cy: number;
  S: number; // effective half-height (aspect-adjusted)
  rot: number;
};

const DWELL = 0.2; // share of each segment spent resting at either end
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
// Strong ease-in-out (cubic): slow out of a stop, slow into the next.
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function aspectScale(aspect: number) {
  // landscape: as designed. Portrait: keep the same width in view, then pull
  // in a little so the set reads big in the free bands above and below text.
  return aspect >= 1.6 ? 1 : Math.max(1, 1.6 / aspect) * (aspect < 0.9 ? 0.7 : 1);
}

/** p in [0,1] over the whole journey; time for the slow drift; aspect = w/h. */
export function camera(p: number, time: number, aspect: number): Cam {
  const n = STOPS.length - 1;
  const u = clamp01(p) * n;
  const i = Math.min(n - 1, Math.floor(u));
  const t = ease(clamp01((u - i - DWELL) / (1 - 2 * DWELL)));
  const a = STOPS[i];
  const b = STOPS[i + 1];

  const l0 = Math.log(a.S);
  const l1 = Math.log(b.S);
  const lm = lerp(l0, l1, t);
  const Sm = Math.exp(lm);
  // Centre moves linearly in *screen* terms: weight by inverse scale, which is
  // what keeps the apparent speed of a zoom constant.
  const inv0 = 1 / a.S;
  const inv1 = 1 / b.S;
  const w = Math.abs(inv1 - inv0) < 1e-6 * inv0 ? t : (1 / Sm - inv0) / (inv1 - inv0);
  const tx = lerp(a.c[0], b.c[0], w);
  const ty = lerp(a.c[1], b.c[1], w);

  // When the two stops are far apart at depth, back out part-way so the eye
  // sees the move (van Wijk style), then dive again.
  const dist = Math.hypot(b.c[0] - a.c[0], b.c[1] - a.c[1]);
  const peak = Math.min(1.2, dist * 0.55);
  const bump = Math.max(0, Math.log(peak) - (l0 + l1) / 2) * Math.sin(Math.PI * t);
  const S = Math.exp(lm + bump) * aspectScale(aspect);

  // slow drift, in screen-relative terms so it scales with the view
  const dx = 0.035 * Math.sin(time / 13) + 0.02 * Math.sin(time / 31 + 1.3);
  const dy = 0.025 * Math.sin(time / 17 + 0.7);
  const rot = lerp(a.rot, b.rot, t) + 0.03 * Math.sin(time / 23);

  const narrow = aspect < 0.9;
  const ax = narrow ? 0.1 * aspect + dx : lerp(a.ax, b.ax, t) * aspect + dx;
  const ay = (narrow ? lerp(a.pay, b.pay, t) : lerp(a.ay, b.ay, t)) + dy;

  // centre-of-screen value so that (tx,ty) lands at screen (ax,ay)
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  return {
    cx: tx - (cr * ax - sr * ay) * S,
    cy: ty - (sr * ax + cr * ay) * S,
    S,
    rot,
  };
}

/** Screen position in half-height units (y up) -> complex plane. */
export function toPlane(cam: Cam, x: number, y: number): [number, number] {
  const cr = Math.cos(cam.rot);
  const sr = Math.sin(cam.rot);
  return [cam.cx + (cr * x - sr * y) * cam.S, cam.cy + (sr * x + cr * y) * cam.S];
}
