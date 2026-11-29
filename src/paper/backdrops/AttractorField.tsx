"use client";

import { useEffect, useRef } from "react";
import { attractorAnchor } from "./attractor/anchor";
import { BASE_PARAMS, burnIn, createSim, step, type Params, type Sim } from "./attractor/sim";

// Aizawa attractor drawn as short ink trails, redrawn from scratch every frame
// (cleared canvas, so nothing can smear into grey fog). Tone comes from stroke overlap.

const TICK = 1 / 60;
const SUBSTEPS = 2;
const SEED = 20260;
const VERMILION_SHARE = 0.04;
const BANDS = 3;
const THREAD = 210;
// Alpha per trail band, tail to head (animated) / (static, longer trails overlap more).
const BAND_ALPHA = [0.075, 0.16, 0.3];
const STATIC_ALPHA = [0.035, 0.06, 0.1];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

interface Colors {
  ink: string;
  accent: string;
}

function readColors(el: HTMLElement): Colors {
  const cs = getComputedStyle(el);
  return {
    ink: cs.getPropertyValue("--p-ink").trim() || "black",
    accent: cs.getPropertyValue("--p-accent").trim() || "red",
  };
}

export default function AttractorField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const params: Params = { ...BASE_PARAMS };

    let w = 0;
    let h = 0;
    let dpr = 1;
    let colors = readColors(canvas);
    let sim: Sim | null = null;
    let simKey = "";
    let sx = new Float32Array(0);
    let sy = new Float32Array(0);
    let nInk = 0;

    // view state (targets are written by listeners, values ease toward them)
    let yawBase = 0.6;
    let scrollT = reduced ? 0.35 : 0;
    let scrollV = scrollT;
    let ptrTX = 0, ptrTY = 0, ptrX = 0, ptrY = 0;
    let scrollDirty = true;
    // Starts already legible (the sim is pre-settled below); the intro only brings it to full strength.
    let intro = reduced ? 1 : 0.55;

    let raf = 0;
    let last = 0;
    let acc = 0;
    let onScreen = true;
    let running = false;

    function build() {
      const narrow = w < 700;
      const count = reduced ? (narrow ? 700 : 1400) : narrow ? 1100 : 2200;
      const trail = reduced ? 150 : 20;
      const key = `${count}:${trail}`;
      if (key === simKey) return;
      simKey = key;
      sim = createSim(count, trail, SEED);
      // Seeds start near the origin; integrate until the particles sit on the attractor so the
      // form is complete at first paint (a few hundred steps left it faint for ~2s).
      burnIn(sim, params, reduced ? 1600 : 900);
      sx = new Float32Array(count * trail);
      sy = new Float32Array(count * trail);
      nInk = Math.floor(count * (1 - VERMILION_SHARE));
    }

    function applyScroll() {
      scrollDirty = false;
      if (reduced) return;
      const r = canvas!.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      scrollT = clamp01((vh - r.top) / (vh + r.height));
    }

    function project() {
      if (!sim) return;
      const { count, trail, hist, head } = sim;
      const yaw = yawBase + scrollV * 2.1 + ptrX * 0.3;
      const pitch = 0.78 + scrollV * 0.35 - ptrY * 0.2;
      const cy = Math.cos(yaw), sy_ = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      // Phone: the text column spans the width, so the form sits in the band above it.
      const narrow = w < 700;
      const S = narrow ? w * 0.17 : Math.min(h * 0.27, w * 0.17);
      const ox = w * (narrow ? 0.64 : 0.73);
      const oy = h * (narrow ? 0.16 : 0.47);
      const zc = 0.6;
      for (let a = 0; a < trail; a++) {
        const slot = (head - a + trail) % trail;
        let o = slot * count * 3;
        for (let i = 0; i < count; i++, o += 3) {
          const x = hist[o], y = hist[o + 1], z = hist[o + 2] - zc;
          const x1 = cy * x - sy_ * y;
          const y1 = sy_ * x + cy * y;
          const depth = cp * y1 - sp * z;
          const up = sp * y1 + cp * z;
          const f = S / (1 + depth * 0.12);
          const idx = i * trail + a;
          sx[idx] = ox + x1 * f;
          sy[idx] = oy - up * f;
        }
      }
    }

    function publishAnchor() {
      if (!attractorAnchor.track || w < 700) {
        attractorAnchor.valid = false;
        return;
      }
      // Head point of a visible particle about THREAD px from the pointer (or the nearest one
      // when the pointer is farther out): a real point on the form, far enough that the
      // thread reads as a line rather than a dot-sized smudge.
      const r = canvas!.getBoundingClientRect();
      const px = attractorAnchor.pointerX - r.left;
      const py = attractorAnchor.pointerY - r.top;
      const trail = sim!.trail;
      let best = Infinity;
      let bx = 0, by = 0;
      for (let i = 0; i < nInk; i += 3) {
        const x = sx[i * trail], y = sy[i * trail];
        if (x < w * 0.5) continue;
        const d = Math.abs(Math.hypot(x - px, y - py) - THREAD);
        if (d < best) {
          best = d;
          bx = x;
          by = y;
        }
      }
      attractorAnchor.valid = best < Infinity;
      attractorAnchor.x = r.left + bx;
      attractorAnchor.y = r.top + by;
    }

    function draw() {
      if (!sim) return;
      project();
      publishAnchor();
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);
      ctx!.lineWidth = 0.75;
      ctx!.lineCap = "round";
      ctx!.lineJoin = "round";
      const { count, trail } = sim;
      const alphas = reduced ? STATIC_ALPHA : BAND_ALPHA;
      const groups: [string, number, number, number][] = [
        [colors.ink, 0, nInk, 1],
        [colors.accent, nInk, count, 1.5],
      ];
      for (const [color, from, to, gain] of groups) {
        ctx!.strokeStyle = color;
        for (let b = 0; b < BANDS; b++) {
          const a0 = Math.floor((b * (trail - 1)) / BANDS);
          const a1 = Math.floor(((b + 1) * (trail - 1)) / BANDS);
          // band 0 is the head end (youngest); alpha table runs tail to head
          ctx!.globalAlpha = alphas[BANDS - 1 - b] * gain * intro;
          ctx!.beginPath();
          for (let i = from; i < to; i++) {
            const base = i * trail;
            ctx!.moveTo(sx[base + a0], sy[base + a0]);
            for (let a = a0 + 1; a <= a1; a++) ctx!.lineTo(sx[base + a], sy[base + a]);
          }
          ctx!.stroke();
        }
      }
      ctx!.globalAlpha = 1;
    }

    function resize(rect: { width: number; height: number }) {
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      colors = readColors(canvas!);
      const m =
        w < 700
          ? "linear-gradient(to bottom, black 24%, transparent 31%)"
          : "linear-gradient(to right, transparent 34%, black 62%), linear-gradient(to bottom, black 60%, transparent 97%)";
      canvas!.style.maskImage = m;
      canvas!.style.setProperty("-webkit-mask-image", m);
      build();
      if (reduced || !running) draw();
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (scrollDirty) applyScroll();

      // fixed-step simulation, independent of display refresh rate
      acc += dt;
      let n = 0;
      while (acc >= TICK && n < 3) {
        // param morph follows the eased scroll value
        params.d = BASE_PARAMS.d - 0.5 + scrollV * 1.0;
        params.b = BASE_PARAMS.b + scrollV * 0.06;
        for (let s = 0; s < SUBSTEPS; s++) step(sim!, params);
        acc -= TICK;
        n++;
      }
      if (n === 3) acc = 0;

      // everything eases; nothing snaps
      const kScroll = 1 - Math.exp(-dt * 3);
      const kPtr = 1 - Math.exp(-dt * 4);
      scrollV += (scrollT - scrollV) * kScroll;
      ptrX += (ptrTX - ptrX) * kPtr;
      ptrY += (ptrTY - ptrY) * kPtr;
      yawBase += dt * 0.05;
      intro = Math.min(1, intro + dt / 1.6);
      draw();
    }

    function sync() {
      const should = onScreen && !document.hidden && !reduced;
      if (should && !running) {
        running = true;
        last = performance.now();
        acc = 0;
        raf = requestAnimationFrame(frame);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    }

    const onPointer = (e: PointerEvent) => {
      ptrTX = (e.clientX / (window.innerWidth || 1)) * 2 - 1;
      ptrTY = (e.clientY / (window.innerHeight || 1)) * 2 - 1;
    };
    const onScroll = () => {
      scrollDirty = true;
    };

    // The static frame must reflect scroll 0.35's morph state before burn-in.
    if (reduced) {
      params.d = BASE_PARAMS.d - 0.5 + scrollV;
      params.b = BASE_PARAMS.b + scrollV * 0.06;
    }

    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r) resize(r);
    });
    ro.observe(canvas);
    const first = canvas.getBoundingClientRect();
    resize(first);

    const io = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1]?.isIntersecting ?? true;
      sync();
    });
    io.observe(canvas);

    if (!reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", sync);
      sync();
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", sync);
      attractorAnchor.valid = false;
      sim = null;
      sx = new Float32Array(0);
      sy = new Float32Array(0);
      canvas.width = 0;
      canvas.height = 0;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 h-full w-full ${className ?? ""}`}
      style={{
        pointerEvents: "none",
        // Keep the form off the headline (left-centre) and fade to paper at the bottom.
        WebkitMaskImage:
          "linear-gradient(to right, transparent 34%, black 62%), linear-gradient(to bottom, black 60%, transparent 97%)",
        WebkitMaskComposite: "source-in",
        maskImage:
          "linear-gradient(to right, transparent 34%, black 62%), linear-gradient(to bottom, black 60%, transparent 97%)",
        maskComposite: "intersect",
      }}
    />
  );
}
