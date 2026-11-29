import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Token / style sanity guard for the Ephemeris design system.
 * Reads src/index.css from disk (framework-agnostic) and asserts the
 * design-system contract holds, including the anti-AI "no blur" rule.
 */
const css = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");

describe("index.css design-system contract", () => {
  it("documents the phi-scale type ramp", () => {
    expect(css).toMatch(/phi-scale \(type ramp\): 15 · 20 · 30 · 48 · 78px/);
  });

  it("defines the core Ephemeris tokens", () => {
    for (const token of ["--ink-void", "--bone", "--amber"]) {
      expect(css, `${token} defined`).toMatch(new RegExp(`${token}\\s*:`));
    }
  });

  it("does NOT use backdrop-blur (anti-AI-slop guard)", () => {
    expect(css).not.toMatch(/backdrop-blur/);
  });
});

/**
 * The light "paper" palette lives in src/press/tokens.css as RGB triples (single source);
 * every --p-* variable derives from them. Guard the contract and the AA contrast of the
 * text tokens on the ground, computed from the triples themselves.
 */
const tokens = readFileSync(resolve(process.cwd(), "src/press/tokens.css"), "utf8");

function triple(name: string): [number, number, number] {
  const m = tokens.match(new RegExp(`--${name}:\\s*(\\d+) (\\d+) (\\d+);`));
  if (!m) throw new Error(`token --${name} not found`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}
function lum([r, g, b]: [number, number, number]) {
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrast(a: [number, number, number], b: [number, number, number]) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("tokens.css light paper contract", () => {
  it("is a light scheme with no grain or atmosphere overlay", () => {
    expect(tokens).toMatch(/color-scheme:\s*light/);
    expect(tokens).not.toMatch(/color-scheme:\s*dark/);
    expect(tokens).not.toMatch(/press-grain|press-atmos/);
  });

  it("keeps the ground a cool white and the ink near-black", () => {
    expect(triple("bg")).toEqual([248, 249, 249]);
    expect(triple("ink")).toEqual([17, 18, 20]);
  });

  it("small text tokens pass WCAG AA (4.5:1) on the ground and on raised surfaces", () => {
    for (const ground of ["bg", "panel"]) {
      for (const t of ["ink", "ink-2", "mute", "faint", "accent", "pos", "neg", "warn"]) {
        expect(contrast(triple(t), triple(ground)), `${t} on ${ground}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("vermilion is for large text and UI only (3:1) and white on the accent button passes AA", () => {
    expect(contrast(triple("vermilion"), triple("bg"))).toBeGreaterThanOrEqual(3);
    expect(contrast(triple("on-accent"), triple("accent"))).toBeGreaterThanOrEqual(4.5);
  });
});
