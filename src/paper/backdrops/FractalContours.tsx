"use client";

import { useEffect, useRef } from "react";
import { readCssColor } from "./fractal/colors";
import { FRAG, VERT } from "./fractal/shaders";

// Seahorse valley boundary point. At the max zoom below the half-height is
// SCALE_MIN, so one pixel is ~SCALE_MIN*2/height ~ 1e-5, well above float32
// spacing (~6e-8 near 0.74); the field stays clean without perturbation maths.
const TARGET: [number, number] = [-0.743644, 0.131826];
const ANCHOR: [number, number] = [0.4, 0.1]; // where TARGET sits on screen (half-height units)
const SCALE_MAX = 1.25;
const SCALE_MIN = 0.004; // ~310x; clamp here, never deeper

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

export default function FractalContours({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return; // paper ground simply shows

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mqReduce.matches;

    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let u: Record<string, WebGLUniformLocation | null> = {};
    let ink: [number, number, number] | null = null;
    let red: [number, number, number] | null = null;
    let lost = false;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const build = () => {
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return false;
      const p = gl.createProgram();
      if (!p) return false;
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.deleteProgram(p);
        return false;
      }
      program = p;
      vao = gl.createVertexArray();
      u = {};
      for (const name of ["uRes", "uCenter", "uScale", "uRot", "uIter", "uRedV", "uInk", "uRed", "uTextR"]) {
        u[name] = gl.getUniformLocation(p, name);
      }
      gl.clearColor(0, 0, 0, 0);
      return true;
    };

    const readColors = () => {
      const scope = canvas.parentElement ?? canvas;
      ink = readCssColor(scope, "--ink");
      red = readCssColor(scope, "--vermilion");
    };

    // ---- state --------------------------------------------------------
    let cssW = 0;
    let cssH = 0;
    let renderScale = 1;
    let narrow = false;
    let scrollT = 0; // eased scroll progress, 0..1
    let scrollGoal = 0;
    let px = 0; // eased pointer, -1..1
    let py = 0;
    let pxGoal = 0;
    let pyGoal = 0;
    let time = 0; // seconds of running (drift) time
    let visible = false;
    let tabVisible = !document.hidden;
    let raf = 0;
    let last = 0;
    let slowMs = 0; // EMA of frame time for adaptive scale
    let adapted = false;
    let ready = false;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      cssW = Math.max(1, r.width);
      cssH = Math.max(1, r.height);
      narrow = cssW < 700;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const s = dpr * renderScale * (narrow ? 0.7 : 1);
      const w = Math.max(1, Math.round(cssW * s));
      const h = Math.max(1, Math.round(cssH * s));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const readScroll = () => {
      const r = canvas.getBoundingClientRect();
      scrollGoal = clamp(-r.top / Math.max(r.height, 1), 0, 1);
    };

    const draw = () => {
      if (!ready || lost || !program || !ink || !red) return;
      const w = canvas.width;
      const h = canvas.height;
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      const logS = Math.log(SCALE_MAX) + (Math.log(SCALE_MIN) - Math.log(SCALE_MAX)) * scrollT;
      const scale = clamp(Math.exp(logS), SCALE_MIN, SCALE_MAX);
      const zoom = SCALE_MAX / scale;

      // slow autonomous drift of the framing: a few tens of seconds per cycle
      const dx = 0.05 * Math.sin(time / 13) + 0.03 * Math.sin(time / 31 + 1.3) + px * 0.06;
      const dy = 0.035 * Math.sin(time / 17 + 0.7) + py * 0.045;
      const rot = 0.05 * Math.sin(time / 23) + px * 0.012;
      const ax = ANCHOR[0] + dx;
      const ay = ANCHOR[1] + dy;
      const cx = TARGET[0] - ax * scale;
      const cy = TARGET[1] - ay * scale;

      const cap = narrow ? 150 : 360;
      const iter = Math.min(cap, (narrow ? 60 : 80) + (narrow ? 25 : 55) * Math.log2(zoom));
      const redV = 7 * Math.log(0.12 * iter + 1);

      // Headline sits left-centre; on tall/narrow stages it spans more width.
      const aspect = cssW / cssH;
      const textR: [number, number] = aspect < 1 ? [0.95, 0.3] : [0.34, 0.28];

      gl.uniform2f(u.uRes, w, h);
      gl.uniform2f(u.uCenter, cx, cy);
      gl.uniform1f(u.uScale, scale);
      gl.uniform1f(u.uRot, rot);
      gl.uniform1f(u.uIter, iter);
      gl.uniform1f(u.uRedV, redV);
      gl.uniform3f(u.uInk, ink[0], ink[1], ink[2]);
      gl.uniform3f(u.uRed, red[0], red[1], red[2]);
      gl.uniform2f(u.uTextR, textR[0], textR[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!running()) return;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016;
      last = now;

      time += dt;
      scrollT += (scrollGoal - scrollT) * (1 - Math.exp(-dt * 2.2));
      px += (pxGoal - px) * (1 - Math.exp(-dt * 2.5));
      py += (pyGoal - py) * (1 - Math.exp(-dt * 2.5));

      draw();
      // Adaptive render scale: if frames run long, step down once (never up).
      slowMs = slowMs ? slowMs * 0.9 + dt * 1000 * 0.1 : dt * 1000;
      if (!adapted && time > 2 && slowMs > 24 && renderScale > 0.6) {
        adapted = true;
        renderScale = 0.7;
        resize();
      }
      raf = requestAnimationFrame(frame);
    };

    const running = () => visible && tabVisible && !reduced && ready && !lost;

    const sync = () => {
      if (running()) {
        if (!raf) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    // ---- listeners ----------------------------------------------------
    const ro = new ResizeObserver(() => {
      resize();
      readScroll();
      if (!reduced) scrollT = scrollGoal; // no animated jump on resize
      if (!running()) draw();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1]?.isIntersecting ?? false;
        if (visible) readScroll();
        sync();
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const onScroll = () => {
      if (!reduced) readScroll();
    };
    const onPointer = (e: PointerEvent) => {
      if (reduced) return;
      pxGoal = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      pyGoal = clamp(1 - (e.clientY / window.innerHeight) * 2, -1, 1);
    };
    const onVis = () => {
      tabVisible = !document.hidden;
      sync();
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      ready = false;
      sync();
    };
    const onRestored = () => {
      lost = false;
      ready = build();
      if (ready) {
        resize();
        if (!running()) draw();
      }
      sync();
    };
    const onReduce = () => {
      reduced = mqReduce.matches;
      if (reduced) {
        scrollT = 0;
        px = py = pxGoal = pyGoal = 0;
        time = 0;
        draw();
      } else {
        readScroll();
      }
      sync();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    mqReduce.addEventListener("change", onReduce);

    // ---- start --------------------------------------------------------
    readColors();
    ready = build() && !!ink && !!red;
    if (ready) {
      resize();
      if (!reduced) {
        readScroll();
        scrollT = scrollGoal;
      }
      draw(); // one static frame; also the reduced-motion result
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ready = false;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      mqReduce.removeEventListener("change", onReduce);
      if (program) gl.deleteProgram(program);
      if (vao) gl.deleteVertexArray(vao);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`absolute inset-0 h-full w-full ${className ?? ""}`}
      style={{ display: "block", pointerEvents: "none" }}
    />
  );
}
