"use client";

import { useEffect, useRef } from "react";
import { readToken } from "./survey/colors";
import { camera, toPlane, type Cam } from "./survey/journey";
import { FRAG, VERT } from "./survey/shaders";

/**
 * FractalSurvey: a hand-surveyed contour map of the Mandelbrot set.
 * Raw WebGL2, one full-screen triangle, one draw call per frame.
 * Mark any text block that must stay clear with `data-survey-mask`.
 */

const LNR = 0.33647; // keep in step with the shader (ln 1.4)
const LENS_R = 76; // css px
const LENS_FADE = 110; // css px over which the lens fades out near text
const REVEAL_MS = 1050;
const RED_DISTANCE = 120; // css px from the coast to the vermilion contour

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// quality steps: pixel budget and iteration multiplier
const QUALITY = [
  { px: 2.2e6, iter: 1 },
  { px: 1.7e6, iter: 0.8 },
  { px: 1.0e6, iter: 0.65 },
  { px: 0.6e6, iter: 0.5 },
];

const fmt = (v: number) => (v < 0 ? "-" : "+") + Math.abs(v).toFixed(7);

export default function FractalSurvey({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const readout = readRef.current;
    if (!wrap || !canvas || !readout) return;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return; // paper shows; readout stays hidden

    const stage = (canvas.closest("[data-survey-stage]") as HTMLElement | null) ?? wrap.parentElement ?? wrap;
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqFine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let reduced = mqReduce.matches;

    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let u: Record<string, WebGLUniformLocation | null> = {};
    let ink: [number, number, number] | null = null;
    let red: [number, number, number] | null = null;
    let paper: [number, number, number] | null = null;
    let lost = false;
    let ready = false;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        if (process.env.NODE_ENV !== "production") console.error(gl.getShaderInfoLog(s));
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
      for (const name of [
        "uRes", "uCenter", "uScale", "uRot", "uIter", "uReveal", "uRedF", "uPx",
        "uInk", "uRed", "uPaper", "uMask", "uMaskFall", "uFade", "uLens", "uJulia",
      ]) {
        u[name] = gl.getUniformLocation(p, name);
      }
      gl.clearColor(0, 0, 0, 0);
      return true;
    };

    const readColors = () => {
      const scope = wrap.parentElement ?? wrap;
      ink = readToken(scope, "--ink");
      red = readToken(scope, "--vermilion");
      paper = readToken(scope, "--paper-raised") ?? readToken(scope, "--paper");
    };

    // ---- state --------------------------------------------------------
    let cssW = 1;
    let cssH = 1;
    let sx = 1; // device px per css px (render scale included)
    let quality = 0;
    let narrow = false;
    let scrollT = 0;
    let scrollGoal = 0;
    let time = 0;
    let visible = false;
    let tabVisible = !document.hidden;
    let raf = 0;
    let last = 0;
    let avgMs = 0;
    let slowFor = 0;
    let revealT = reduced ? 1 : 0;
    let cam: Cam = camera(0, 0, 1.6);
    // pointer / lens
    let lensOn = false;
    let lensGoalX = 0;
    let lensGoalY = 0;
    let lensX = 0;
    let lensY = 0;
    let lensA = 0;
    let lensSeen = false;
    // mask rect in css px, top-left origin
    let mask: [number, number, number, number] = [0, 0, 0, 0];
    let lastText = "";

    const readMask = () => {
      const cr = canvas.getBoundingClientRect();
      const els = stage.querySelectorAll("[data-survey-mask]");
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        // sticky/scrolled stage: positions are relative to the canvas itself
        x0 = Math.min(x0, r.left - cr.left);
        y0 = Math.min(y0, r.top - cr.top);
        x1 = Math.max(x1, r.right - cr.left);
        y1 = Math.max(y1, r.bottom - cr.top);
      });
      if (x1 < x0) {
        mask = [cssW * 0.04, cssH * 0.22, cssW * 0.55, cssH * 0.78];
      } else {
        const pad = 14;
        mask = [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      cssW = Math.max(1, r.width);
      cssH = Math.max(1, r.height);
      narrow = cssW < 700;
      const q = QUALITY[Math.min(QUALITY.length - 1, quality + (narrow ? 1 : 0))];
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // device scale, capped by the quality pixel budget
      sx = Math.min(dpr, Math.sqrt(q.px / (cssW * cssH)));
      const w = Math.max(1, Math.round(cssW * sx));
      const h = Math.max(1, Math.round(cssH * sx));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      readMask();
    };

    const readScroll = () => {
      const r = stage.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      scrollGoal = travel > 8 ? clamp(-r.top / travel, 0, 1) : clamp(-r.top / Math.max(r.height, 1), 0, 1);
    };

    const aspect = () => cssW / cssH;

    const setReadout = (julia: [number, number] | null, zoomVal: number) => {
      const j = julia ? `${fmt(julia[0])}  ${fmt(julia[1])}i` : "-";
      const text =
        `centre   ${fmt(cam.cx)}  ${fmt(cam.cy)}i\n` +
        `zoom     x${zoomVal.toFixed(1)}\n` +
        `julia c  ${j}`;
      if (text !== lastText) {
        lastText = text;
        readout.textContent = text;
      }
    };

    const draw = () => {
      if (!ready || lost || !program || !ink || !red || !paper) return;
      const w = canvas.width;
      const h = canvas.height;
      const asp = aspect();
      cam = camera(reduced ? 0 : scrollT, reduced ? 0 : time, asp);

      // iterations grow with depth, within the quality tier
      const zoomVal = 1.8 / (cam.S * asp);
      const q = QUALITY[Math.min(QUALITY.length - 1, quality + (narrow ? 1 : 0))];
      const cap = narrow ? 220 : 420;
      const iter = Math.min(cap, (90 + 70 * Math.log2(Math.max(1, zoomVal))) * q.iter);

      const pxC = (2 * cam.S) / h; // plane units per device px
      const redF = Math.log(RED_DISTANCE * sx * pxC) / LNR;

      const lensRDev = LENS_R * sx;
      const lensYUp = h - lensY * sx;

      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform2f(u.uRes, w, h);
      gl.uniform2f(u.uCenter, cam.cx, cam.cy);
      gl.uniform1f(u.uScale, cam.S);
      gl.uniform1f(u.uRot, cam.rot);
      gl.uniform1f(u.uIter, iter);
      gl.uniform1f(u.uReveal, revealT);
      gl.uniform1f(u.uRedF, redF);
      gl.uniform1f(u.uPx, sx);
      gl.uniform3f(u.uInk, ink[0], ink[1], ink[2]);
      gl.uniform3f(u.uRed, red[0], red[1], red[2]);
      gl.uniform3f(u.uPaper, paper[0], paper[1], paper[2]);
      gl.uniform4f(u.uMask, mask[0] * sx, h - mask[3] * sx, mask[2] * sx, h - mask[1] * sx);
      gl.uniform1f(u.uMaskFall, (narrow ? 70 : 210) * sx);
      gl.uniform2f(u.uFade, narrow ? 0.1 : 0.05, narrow ? 0.1 : 0.3);

      // Julia constant = the plane value under the lens centre.
      let julia: [number, number] | null = null;
      if (lensA > 0.004 && lensOn && !reduced) {
        const hx = ((lensX - cssW / 2) / (cssH / 2));
        const hy = -((lensY - cssH / 2) / (cssH / 2));
        julia = toPlane(cam, hx, hy);
        gl.uniform4f(u.uLens, lensX * sx, lensYUp, lensRDev, lensA);
        gl.uniform2f(u.uJulia, julia[0], julia[1]);
      } else {
        gl.uniform4f(u.uLens, 0, 0, lensRDev, 0);
        gl.uniform2f(u.uJulia, 0, 0);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      setReadout(julia, zoomVal);
    };

    const running = () => visible && tabVisible && !reduced && ready && !lost;

    const frame = (now: number) => {
      raf = 0;
      if (!running()) return;
      const dtRaw = last ? (now - last) / 1000 : 0.016;
      const dt = Math.min(dtRaw, 0.1);
      last = now;
      time += dt;
      revealT = clamp(revealT + (dt * 1000) / REVEAL_MS, 0, 1);
      scrollT += (scrollGoal - scrollT) * (1 - Math.exp(-dt * 4));

      // lens: eased lag, and fade near the headline block
      if (lensOn) {
        if (!lensSeen) {
          lensX = lensGoalX;
          lensY = lensGoalY;
          lensSeen = true;
        }
        const k = 1 - Math.exp(-dt * 9);
        lensX += (lensGoalX - lensX) * k;
        lensY += (lensGoalY - lensY) * k;
      }
      const ex = Math.max(mask[0] - lensX, 0, lensX - mask[2]);
      const ey = Math.max(mask[1] - lensY, 0, lensY - mask[3]);
      const dText = Math.hypot(ex, ey);
      const edge = Math.min(lensX, cssW - lensX, lensY, cssH - lensY);
      const want =
        lensOn && revealT > 0.85
          ? smooth(LENS_R * 0.25, LENS_R * 0.25 + LENS_FADE, dText) * smooth(-LENS_R, LENS_R * 0.6, edge)
          : 0;
      lensA += (want - lensA) * (1 - Math.exp(-dt * 10));
      if (lensA < 0.003 && want === 0) lensA = 0;

      draw();

      // adaptive quality: step down (never up) when the average frame is slow
      if (dtRaw < 0.25) avgMs = avgMs ? avgMs * 0.92 + dtRaw * 1000 * 0.08 : dtRaw * 1000;
      if (time > 1.2 && avgMs > 20 && quality < QUALITY.length - 1) {
        slowFor += dt;
        if (slowFor > 0.8) {
          quality += 1;
          slowFor = 0;
          avgMs = 0;
          resize();
        }
      } else {
        slowFor = 0;
      }
      raf = requestAnimationFrame(frame);
    };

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
      if (!reduced) scrollT = scrollGoal;
      if (!running()) draw();
    });
    ro.observe(canvas);
    stage.querySelectorAll("[data-survey-mask]").forEach((el) => ro.observe(el));

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1]?.isIntersecting ?? false;
        if (visible) readScroll();
        sync();
      },
      { threshold: 0 },
    );
    io.observe(stage);

    const onScroll = () => {
      if (!reduced) readScroll();
    };
    const onPointer = (e: PointerEvent) => {
      if (reduced || e.pointerType === "touch" || !mqFine.matches) return;
      const r = canvas.getBoundingClientRect();
      lensGoalX = e.clientX - r.left;
      lensGoalY = e.clientY - r.top;
      lensOn = true;
    };
    const onLeave = () => {
      lensOn = false;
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
      readColors();
      ready = build() && !!ink && !!red && !!paper;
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
        lensOn = false;
        lensA = 0;
        revealT = 1;
        draw();
      } else {
        readScroll();
      }
      sync();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    mqReduce.addEventListener("change", onReduce);
    document.fonts?.ready.then(() => {
      readMask();
    });

    // ---- start --------------------------------------------------------
    readColors();
    ready = build() && !!ink && !!red && !!paper;
    if (ready) {
      resize();
      if (!reduced) {
        readScroll();
        scrollT = scrollGoal;
      }
      draw(); // first frame: reveal at 0 (reduced motion: the finished map)
      readout.parentElement?.setAttribute("data-ready", "true");
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ready = false;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      mqReduce.removeEventListener("change", onReduce);
      if (program) gl.deleteProgram(program);
      if (vao) gl.deleteVertexArray(vao);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  const tick = (pos: React.CSSProperties): React.ReactElement => (
    <span
      style={{
        position: "absolute",
        width: 11,
        height: 11,
        borderColor: "var(--ink-faint)",
        borderStyle: "solid",
        borderWidth: 0,
        opacity: 0.7,
        ...pos,
      }}
    />
  );

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`survey-map ${className ?? ""}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}
    >
      <style>{`
        .survey-map .survey-furniture { opacity: 0; transition: opacity 600ms cubic-bezier(0.23, 1, 0.32, 1) 700ms; }
        .survey-map[data-ready="true"] .survey-furniture,
        .survey-map .survey-readout[data-ready="true"] { opacity: 1; }
      `}</style>
      <canvas
        ref={canvasRef}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
      />
      <div className="survey-readout survey-furniture" style={{ position: "absolute", inset: 0 }}>
        {tick({ top: 16, left: 16, borderTopWidth: 1, borderLeftWidth: 1 })}
        {tick({ top: 16, right: 16, borderTopWidth: 1, borderRightWidth: 1 })}
        {tick({ bottom: 16, left: 16, borderBottomWidth: 1, borderLeftWidth: 1 })}
        {tick({ bottom: 16, right: 16, borderBottomWidth: 1, borderRightWidth: 1 })}
        <pre
          ref={readRef}
          style={{
            position: "absolute",
            right: 36,
            bottom: 32,
            margin: 0,
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            lineHeight: 1.6,
            letterSpacing: 0,
            fontVariantNumeric: "tabular-nums",
            color: "var(--ink-mute)",
            whiteSpace: "pre",
            textAlign: "left",
            minWidth: "36ch",
          }}
        />
      </div>
    </div>
  );
}
