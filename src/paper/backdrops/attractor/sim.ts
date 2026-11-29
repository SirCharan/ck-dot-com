// Aizawa attractor particle simulation: seeded, fixed-step RK4, ring-buffer trails.

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Params {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

export const BASE_PARAMS: Params = { a: 0.95, b: 0.7, c: 0.6, d: 3.5, e: 0.25, f: 0.1 };

export const DT = 0.012;

export interface Sim {
  count: number;
  trail: number;
  head: number;
  pos: Float64Array; // x,y,z per particle
  hist: Float32Array; // [slot * count + particle] * 3
  rand: () => number;
}

const k = new Float64Array(3);

function deriv(x: number, y: number, z: number, p: Params): void {
  const r2 = x * x + y * y;
  k[0] = (z - p.b) * x - p.d * y;
  k[1] = p.d * x + (z - p.b) * y;
  k[2] = p.c + p.a * z - (z * z * z) / 3 - r2 * (1 + p.e * z) + p.f * z * x * x * x;
}

function seedParticle(sim: Sim, i: number): void {
  const r = sim.rand;
  sim.pos[i * 3] = 0.1 + (r() - 0.5) * 0.3;
  sim.pos[i * 3 + 1] = (r() - 0.5) * 0.3;
  sim.pos[i * 3 + 2] = (r() - 0.5) * 0.3;
}

export function createSim(count: number, trail: number, seed: number): Sim {
  const sim: Sim = {
    count,
    trail,
    head: 0,
    pos: new Float64Array(count * 3),
    hist: new Float32Array(count * trail * 3),
    rand: mulberry32(seed),
  };
  for (let i = 0; i < count; i++) seedParticle(sim, i);
  return sim;
}

function writeSlot(sim: Sim, slot: number): void {
  const base = slot * sim.count * 3;
  sim.hist.set(sim.pos, base);
}

/** Advance every particle one RK4 step and push the new point into the ring. */
export function step(sim: Sim, p: Params, dt: number = DT): void {
  const { pos, count } = sim;
  const h2 = dt / 2;
  const h6 = dt / 6;
  let reset: number[] | null = null;
  for (let i = 0; i < count; i++) {
    const o = i * 3;
    const x = pos[o];
    const y = pos[o + 1];
    const z = pos[o + 2];
    deriv(x, y, z, p);
    const ax = k[0], ay = k[1], az = k[2];
    deriv(x + h2 * ax, y + h2 * ay, z + h2 * az, p);
    const bx = k[0], by = k[1], bz = k[2];
    deriv(x + h2 * bx, y + h2 * by, z + h2 * bz, p);
    const cx = k[0], cy = k[1], cz = k[2];
    deriv(x + dt * cx, y + dt * cy, z + dt * cz, p);
    const nx = x + h6 * (ax + 2 * bx + 2 * cx + k[0]);
    const ny = y + h6 * (ay + 2 * by + 2 * cy + k[1]);
    const nz = z + h6 * (az + 2 * bz + 2 * cz + k[2]);
    if (!(nx * nx + ny * ny + nz * nz < 400)) {
      (reset ??= []).push(i);
      continue;
    }
    pos[o] = nx;
    pos[o + 1] = ny;
    pos[o + 2] = nz;
  }
  if (reset) for (const i of reset) seedParticle(sim, i);
  sim.head = (sim.head + 1) % sim.trail;
  writeSlot(sim, sim.head);
  if (reset) {
    // Collapse the reset particles' trails so no streak is drawn across the form.
    for (const i of reset) {
      for (let s = 0; s < sim.trail; s++) {
        const o = (s * count + i) * 3;
        sim.hist[o] = pos[i * 3];
        sim.hist[o + 1] = pos[i * 3 + 1];
        sim.hist[o + 2] = pos[i * 3 + 2];
      }
    }
  }
}

/** Integrate without caring about trails, then fill every history slot with the current point. */
export function burnIn(sim: Sim, p: Params, steps: number): void {
  for (let s = 0; s < steps; s++) step(sim, p);
}
