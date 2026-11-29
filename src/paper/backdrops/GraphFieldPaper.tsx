"use client";

import { useEffect, useRef } from "react";
import {
  forceSimulation,
  forceManyBody,
  forceLink,
  forceCollide,
  forceX,
  forceY,
  type Simulation,
} from "d3-force";
import { buildGraph, mulberry32, nid, type GLink, type GNode, type Tone } from "./graph/build";

/**
 * Knowledge-graph backdrop, inked for a light paper ground.
 * Clusters are told apart by tone and filled vs outlined. Vermilion is reserved
 * for pulses and hover. The canvas takes pointer events only while the cursor is
 * over a node (or dragging), so the headline and buttons stay clickable.
 */

const GROW_MS = 720;
const REVEAL_MS = 48;
const REVEAL_BATCH = 4;
const SEED_FRAC = 0.05;
const PULSE_EVERY = 28;
const MAX_PULSES = 9;

type Pulse = { link: number; t: number; speed: number };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export default function GraphFieldPaper({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    if (!parent || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Ink comes from the .paper tokens at runtime.
    const cs = getComputedStyle(canvas.closest(".paper") ?? parent);
    const token = (name: string) => cs.getPropertyValue(name).trim() || "currentColor";
    const C = {
      paper: token("--paper"),
      ink: token("--ink"),
      vermilion: token("--vermilion"),
    };
    const TONE: Record<Tone, string> = {
      ink: C.ink,
      mute: token("--ink-mute"),
      faint: token("--ink-faint"),
    };

    let w = parent.clientWidth;
    let h = parent.clientHeight;
    const scale = w < 700 ? 0.42 : w < 1100 ? 0.72 : 1;
    const narrow = w < 700;
    const { nodes, links } = buildGraph(11, scale);
    // Phone: the text column spans the full width, so the graph lives in the band above it.
    if (narrow) {
      for (const n of nodes) {
        n.cx = Math.max(0.12, Math.min(0.94, (n.cx - 0.5) * 1.7 + 0.12));
        n.cy = 0.09 + n.cy * 0.18;
      }
    }
    const spread = narrow ? 1.25 : 1;
    const rnd = mulberry32(23);

    const incident = new Map<number, number[]>();
    for (const l of links) {
      const a = l.source as number;
      const b = l.target as number;
      (incident.get(a) ?? incident.set(a, []).get(a)!).push(b);
      (incident.get(b) ?? incident.set(b, []).get(b)!).push(a);
    }

    const active: GNode[] = [];
    const activeLinks: GLink[] = [];
    const shown = new Uint8Array(nodes.length);
    let cursor = 0;

    const linkForce = forceLink<GNode, GLink>(activeLinks)
      .id((d) => d.id)
      .distance((l) => ((l.source as GNode).comm === 4 ? 32 : 26) * spread)
      .strength(0.1);

    const sim: Simulation<GNode, undefined> = forceSimulation(active)
      .force("charge", forceManyBody().strength((scale < 0.6 ? -18 : -26) * spread).theta(0.9))
      .force("link", linkForce)
      .force("x", forceX<GNode>((d) => d.cx * w).strength((d) => d.cs * 0.85))
      .force("y", forceY<GNode>((d) => d.cy * h).strength((d) => d.cs * 0.85))
      .force("collide", forceCollide<GNode>().radius((d) => d.r + 1.8))
      .alpha(0.82)
      .alphaDecay(0.016)
      .velocityDecay(0.46);
    sim.stop();

    function reveal(count: number, now: number) {
      for (let c = 0; c < count && cursor < nodes.length; c++) {
        const n = nodes[cursor++];
        let placed = false;
        const inc = incident.get(n.id);
        if (inc) {
          for (const o of inc) {
            if (shown[o]) {
              n.x = (nodes[o].x ?? n.cx * w) + (rnd() - 0.5) * 14;
              n.y = (nodes[o].y ?? n.cy * h) + (rnd() - 0.5) * 14;
              n.vx = (rnd() - 0.5) * 1.6;
              n.vy = (rnd() - 0.5) * 1.6;
              placed = true;
              break;
            }
          }
        }
        if (!placed) {
          n.x = n.cx * w + (rnd() - 0.5) * w * 0.08;
          n.y = n.cy * h + (rnd() - 0.5) * h * 0.08;
        }
        n.born = now;
        shown[n.id] = 1;
        active.push(n);
      }
      for (const l of links) {
        if (l._on) continue;
        if (shown[nid(l.source)] && shown[nid(l.target)]) {
          l._on = true;
          activeLinks.push(l);
        }
      }
      sim.nodes(active);
      linkForce.links(activeLinks);
      sim.alpha(Math.max(sim.alpha(), 0.32)).restart();
    }

    // Paper dissolve: nothing under the headline (left-centre), fade toward the bottom edge.
    const vis = (x: number, y: number) =>
      narrow
        ? 1 - smooth(0.27, 0.36, y / h)
        : smooth(0.3, 0.6, x / w) * (1 - smooth(0.72, 1, y / h));

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      w = parent!.clientWidth;
      h = parent!.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      canvas!.style.width = w + "px";
      canvas!.style.height = h + "px";
    }
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(0);
    });
    ro.observe(parent);

    // user camera (zoom/drag) and scroll camera (pull-back)
    let k = 1;
    let tx = 0;
    let ty = 0;
    let camP = 0;
    let targetP = 0;
    const camScale = () => 1 - 0.12 * camP;
    const camDrift = () => -h * 0.07 * camP;

    let hover = -1;
    let dragging: GNode | null = null;
    const neighbors = new Set<number>();

    const toGraph = (sx: number, sy: number) => {
      const cz = camScale();
      return {
        x: w / 2 + ((sx - tx) / k - w / 2) / cz,
        y: h / 2 + ((sy - ty) / k - h / 2 - camDrift()) / cz,
      };
    };
    function nodeAt(gx: number, gy: number) {
      const rad = 14 / (k * camScale());
      for (let i = active.length - 1; i >= 0; i--) {
        const n = active[i];
        const dx = (n.x ?? 0) - gx;
        const dy = (n.y ?? 0) - gy;
        const rr = n.r + rad;
        if (dx * dx + dy * dy < rr * rr && vis(n.x ?? 0, n.y ?? 0) > 0.3) return n;
      }
      return null;
    }
    function setHover(n: GNode | null) {
      const id = n ? n.id : -1;
      if (id === hover) return;
      hover = id;
      neighbors.clear();
      if (n) {
        for (const l of activeLinks) {
          const s = nid(l.source);
          const t = nid(l.target);
          if (s === id) neighbors.add(t);
          if (t === id) neighbors.add(s);
        }
      }
    }

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (dragging) {
        const g = toGraph(px, py);
        dragging.fx = g.x;
        dragging.fy = g.y;
        sim.alphaTarget(0.12).restart();
        return;
      }
      const inside = px >= 0 && py >= 0 && px <= rect.width && py <= rect.height;
      const t = e.target;
      const overUi =
        t instanceof Element && t !== canvas && !!t.closest("a,button,input,textarea,select,[role=button]");
      let n: GNode | null = null;
      if (inside && !overUi) {
        const g = toGraph(px, py);
        n = nodeAt(g.x, g.y);
      }
      setHover(n);
      // Capture pointer events only while over a node; everything else passes through.
      canvas.style.pointerEvents = n ? "auto" : "none";
      canvas.style.cursor = n ? "pointer" : "";
    };
    const onDown = (e: PointerEvent) => {
      if (hover < 0) return;
      const n = active.find((a) => a.id === hover);
      if (!n) return;
      const rect = canvas.getBoundingClientRect();
      const g = toGraph(e.clientX - rect.left, e.clientY - rect.top);
      dragging = n;
      n.fx = g.x;
      n.fy = g.y;
      canvas.style.cursor = "grabbing";
      sim.alphaTarget(0.16).restart();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging.fx = null;
      dragging.fy = null;
      dragging = null;
      sim.alphaTarget(0.004);
      canvas.style.cursor = hover >= 0 ? "pointer" : "";
    };
    const onWheel = (e: WheelEvent) => {
      // never hijack page scroll: zoom only with cmd/ctrl (or trackpad pinch)
      if (!e.ctrlKey && !e.metaKey) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px < 0 || py < 0 || px > rect.width || py > rect.height) return;
      e.preventDefault();
      const nk = Math.max(0.4, Math.min(3.2, k * Math.exp(-e.deltaY * 0.0011)));
      tx = px - ((px - tx) * nk) / k;
      ty = py - ((py - ty) * nk) / k;
      k = nk;
    };
    const onScroll = () => {
      const r = parent.getBoundingClientRect();
      targetP = clamp01(-r.top / Math.max(1, r.height));
    };

    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      camP = targetP;
    }

    const pulses: Pulse[] = [];
    let pulseClock = 0;
    function spawnPulse() {
      if (pulses.length > MAX_PULSES || activeLinks.length === 0) return;
      pulses.push({
        link: (rnd() * activeLinks.length) | 0,
        t: 0,
        speed: 0.004 + rnd() * 0.008,
      });
    }

    const growOf = (n: GNode, now: number) => {
      if (reduced || n.born == null) return 1;
      const g = Math.min(1, (now - n.born) / GROW_MS);
      return 1 - Math.pow(1 - g, 3);
    };

    function draw(now: number) {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      ctx!.translate(tx, ty);
      ctx!.scale(k, k);
      const cz = camScale();
      ctx!.translate(w / 2, h / 2 + camDrift());
      ctx!.scale(cz, cz);
      ctx!.translate(-w / 2, -h / 2);
      const sw = k * cz;

      ctx!.lineCap = "round";
      for (const l of activeLinks) {
        const s = l.source as GNode;
        const t = l.target as GNode;
        const g = Math.min(growOf(s, now), growOf(t, now));
        const v = Math.min(vis(s.x!, s.y!), vis(t.x!, t.y!)) * g;
        if (v <= 0.02) continue;
        const lit = hover >= 0 && (s.id === hover || t.id === hover);
        ctx!.strokeStyle = lit ? C.vermilion : C.ink;
        ctx!.globalAlpha = lit ? 0.85 * v : (hover >= 0 ? 0.05 : 0.16) * v;
        ctx!.lineWidth = (lit ? 1.8 : 0.6) / sw;
        ctx!.beginPath();
        ctx!.moveTo(s.x!, s.y!);
        ctx!.lineTo(t.x!, t.y!);
        ctx!.stroke();
      }

      ctx!.fillStyle = C.vermilion;
      for (const p of pulses) {
        const l = activeLinks[p.link];
        if (!l) continue;
        const s = l.source as GNode;
        const t = l.target as GNode;
        const x = s.x! + (t.x! - s.x!) * p.t;
        const y = s.y! + (t.y! - s.y!) * p.t;
        const v = vis(x, y);
        if (v <= 0.02) continue;
        ctx!.globalAlpha = v;
        ctx!.beginPath();
        ctx!.arc(x, y, 1.8 / sw, 0, Math.PI * 2);
        ctx!.fill();
      }

      for (const n of active) {
        const g = growOf(n, now);
        const v = vis(n.x!, n.y!) * Math.min(1, g);
        if (v <= 0.02) continue;
        const dim = hover >= 0 && n.id !== hover && !neighbors.has(n.id);
        ctx!.globalAlpha = (dim ? 0.18 : 0.82) * v;
        const rr = n.r * 0.85 * (0.3 + 0.7 * Math.min(1, g));
        const isHover = n.id === hover;
        ctx!.beginPath();
        ctx!.arc(n.x!, n.y!, rr, 0, Math.PI * 2);
        if (n.hollow && !isHover) {
          ctx!.fillStyle = C.paper;
          ctx!.fill();
          ctx!.strokeStyle = TONE[n.tone];
          ctx!.lineWidth = 1.1 / sw;
          ctx!.stroke();
        } else {
          ctx!.fillStyle = isHover ? C.ink : TONE[n.tone];
          ctx!.fill();
          if (isHover) {
            ctx!.strokeStyle = C.vermilion;
            ctx!.lineWidth = 1.8 / sw;
            ctx!.stroke();
          }
        }
      }
      ctx!.globalAlpha = 1;
    }

    let raf = 0;
    let running = false;
    let onScreen = true;
    let lastReveal = 0;

    function frame(now: number) {
      if (cursor < nodes.length && now - lastReveal > REVEAL_MS) {
        reveal(REVEAL_BATCH, now);
        lastReveal = now;
      }
      // idle breathing after settle
      if (cursor >= nodes.length && sim.alpha() < 0.028 && !dragging) {
        for (let i = 0; i < 3; i++) {
          const n = active[(rnd() * active.length) | 0];
          if (!n || n.fx != null) continue;
          n.vx = (n.vx ?? 0) + (rnd() - 0.5) * 0.22;
          n.vy = (n.vy ?? 0) + (rnd() - 0.5) * 0.22;
        }
        sim.alpha(0.04).restart();
      }
      pulseClock++;
      if (pulseClock % PULSE_EVERY === 0) spawnPulse();
      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].t += pulses[i].speed;
        if (pulses[i].t >= 1) pulses.splice(i, 1);
      }
      camP += (targetP - camP) * 0.1;
      draw(now);
      if (running) raf = requestAnimationFrame(frame);
    }

    function sync() {
      const should = onScreen && !document.hidden;
      if (should && !running) {
        running = true;
        sim.alphaTarget(0.004).restart();
        raf = requestAnimationFrame(frame);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
        sim.stop();
      }
    }

    let io: IntersectionObserver | null = null;
    const onVis = () => sync();
    if (reduced) {
      reveal(nodes.length, 0);
      for (let i = 0; i < 400; i++) sim.tick();
      sim.stop();
      draw(0);
    } else {
      const t = performance.now();
      reveal(Math.max(6, Math.floor(nodes.length * SEED_FRAC)), t - GROW_MS);
      for (let i = 0; i < 40; i++) sim.tick();
      lastReveal = t;
      sync();
      document.addEventListener("visibilitychange", onVis);
      io = new IntersectionObserver(
        ([e]) => {
          onScreen = e.isIntersecting;
          sync();
        },
        { threshold: 0 },
      );
      io.observe(parent);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      sim.stop();
      ro.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 ${className ?? ""}`}
      style={{ pointerEvents: "none", touchAction: "pan-y" }}
    />
  );
}
