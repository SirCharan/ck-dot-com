"use client";

import { useEffect, useRef } from "react";
import { attractorAnchor } from "@/paper/backdrops/attractor/anchor";
import { DESKTOP_MOTION } from "./media";
import "./cursor.css";

const TEXT_INPUT =
  "textarea, select, [contenteditable]:not([contenteditable='false']), input:not([type='button'],[type='submit'],[type='reset'],[type='checkbox'],[type='radio'],[type='range'],[type='color'],[type='file'],[type='image'])";
const CHART = ".tr-hit, .bl-ch-svg, [data-cursor-chart]";
const BUTTON =
  "button, summary, [role='button'], input[type='submit'], input[type='button'], a[class*='btn'], a[class*='cta'], a[class*='button']";
const LINK = "a[href], [role='link'], [role='slider'], label";
const DISABLED = ":disabled, [aria-disabled='true']";
const RING = 36;
const MAX_ALPHA = 0.5;
const TAU = 70; // ms: the ring closes ~63% of the gap in 70ms and settles in ~250ms

type State = "idle" | "link" | "label" | "button" | "chart" | "hide";

/**
 * A solid dot that tracks the pointer exactly plus a 36px ring that trails it. The ring grows
 * over links and cards (a label when data-cursor is set), morphs to the rect of a button,
 * gives way to a thin crosshair over chart scrubbers, and squeezes on press. Inside the hero
 * (data-thread-zone) a hairline still runs from the dot to a particle on the attractor.
 *
 * The native cursor is hidden (html.paper-cursor-on) only after the first real pointermove,
 * and is restored if anything throws, the tab hides, a touch arrives or the media query stops
 * matching. State changes ride delegated pointerover; the rAF loop runs only while the ring
 * is catching up or the hero thread is live.
 */
export default function Cursor({ active = true }: { active?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const holeRefs = useRef<SVGRectElement[]>([]);
  const maskId = "pc-thread-mask";

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MOTION);
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const body = bodyRef.current;
    const label = labelRef.current;
    const line = lineRef.current;
    if (!root || !dot || !ring || !body || !label || !line) return;
    const html = document.documentElement;

    let on = false;
    let shown = false;
    let raf = 0;
    let last = 0;
    let px = -100, py = -100; // pointer
    let rx = -100, ry = -100; // ring
    let tx = -100, ty = -100; // ring target
    let ax = 0, ay = 0, alpha = 0; // tether
    let state: State = "idle";
    let target: Element | null = null;
    let magnet: HTMLElement | null = null;
    let zone: DOMRect | null = null;
    let inside = false;
    let scrollTimer = 0;

    const setSize = (w: number, h: number, r: number) => {
      body.style.setProperty("--w", `${w}px`);
      body.style.setProperty("--h", `${h}px`);
      body.style.setProperty("--r", `${r}px`);
    };

    const place = () => {
      dot.style.transform = `translate3d(${px}px,${py}px,0)`;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    };

    // Cached on enter and refreshed on scroll/resize: the magnetic target's rect and the hero geometry.
    const measureMagnet = () => {
      if (!magnet) return;
      const r = magnet.getBoundingClientRect();
      const pad = 6;
      const cs = getComputedStyle(magnet).borderTopLeftRadius;
      const raw = cs.endsWith("%") ? Math.min(r.width, r.height) / 2 : parseFloat(cs) || 0;
      const w = Math.max(r.width + pad * 2, RING);
      const h = Math.max(r.height + pad * 2, RING);
      setSize(w, h, Math.min(raw + pad, Math.min(w, h) / 2));
      tx = r.left + r.width / 2;
      ty = r.top + r.height / 2;
    };
    const measureZone = () => {
      const z = document.querySelector<HTMLElement>("[data-thread-zone]");
      zone = z ? z.getBoundingClientRect() : null;
      const holes = document.querySelectorAll<HTMLElement>("[data-thread-avoid]");
      holeRefs.current.forEach((h, i) => {
        const el = holes[i];
        if (!el) return h.setAttribute("width", "0");
        const r = el.getBoundingClientRect();
        h.setAttribute("x", String(r.left - 12));
        h.setAttribute("y", String(r.top - 12));
        h.setAttribute("width", String(r.width + 24));
        h.setAttribute("height", String(r.height + 24));
      });
    };

    const apply = (s: State, text = "") => {
      state = s;
      root.dataset.s = s;
      label.textContent = s === "label" ? text : "";
      if (s === "link") setSize(RING * 1.7, RING * 1.7, RING);
      else if (s === "label") setSize(RING * 2.1, RING * 2.1, RING * 2);
      else if (s === "button") measureMagnet();
      else setSize(RING, RING, RING);
      if (s !== "button") {
        tx = px;
        ty = py;
      }
      kick();
    };

    const classify = (t: Element | null) => {
      target = t;
      magnet = null;
      if (!t || !t.closest) return apply("idle");
      if (t.closest("iframe") || t.closest(TEXT_INPUT)) return apply("hide");
      if (t.closest(CHART)) return apply("chart");
      const btn = t.closest<HTMLElement>(BUTTON);
      if (btn && !btn.matches(DISABLED)) {
        const r = btn.getBoundingClientRect();
        if (r.width <= 420 && r.height <= 120) {
          magnet = btn;
          return apply("button");
        }
      }
      const tagged = t.closest<HTMLElement>("[data-cursor]");
      if (tagged && !tagged.matches(DISABLED)) return apply("label", tagged.dataset.cursor ?? "");
      const link = t.closest(LINK);
      if (link && !link.matches(DISABLED)) return apply("link");
      apply("idle");
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(now - (last || now), 50);
      last = now;
      const k = 1 - Math.exp(-dt / TAU);
      rx += (tx - rx) * k;
      ry += (ty - ry) * k;
      const catching = Math.abs(tx - rx) > 0.1 || Math.abs(ty - ry) > 0.1;
      if (!catching) {
        rx = tx;
        ry = ty;
      }
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;

      inside = !!zone && shown && px >= zone.left && px <= zone.right && py >= zone.top && py <= zone.bottom;
      attractorAnchor.track = inside;
      attractorAnchor.pointerX = px;
      attractorAnchor.pointerY = py;
      const live = inside && attractorAnchor.valid;
      if (live) {
        // The anchor glides between particles instead of jumping.
        if (alpha < 0.02) {
          ax = attractorAnchor.x;
          ay = attractorAnchor.y;
        }
        ax += (attractorAnchor.x - ax) * 0.18;
        ay += (attractorAnchor.y - ay) * 0.18;
      }
      alpha += ((live ? MAX_ALPHA : 0) - alpha) * 0.12;
      if (alpha < 0.005) alpha = 0;
      line.style.opacity = String(alpha);
      if (alpha > 0) {
        line.setAttribute("x1", String(px));
        line.setAttribute("y1", String(py));
        line.setAttribute("x2", String(ax));
        line.setAttribute("y2", String(ay));
      }
      if (catching || inside || alpha > 0) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const kick = () => {
      if (!raf && on) raf = requestAnimationFrame(frame);
    };

    const reveal = () => {
      if (shown) return;
      shown = true;
      // Same frame as the first position: the native cursor goes only once ours exists.
      rx = tx = px;
      ry = ty = py;
      place();
      root.dataset.live = "1";
      html.classList.add("paper-cursor-on");
    };
    const conceal = () => {
      shown = false;
      delete root.dataset.live;
      html.classList.remove("paper-cursor-on");
    };

    const safe =
      <E extends Event>(fn: (e: E) => void) =>
      (e: E) => {
        try {
          fn(e);
        } catch {
          disable();
        }
      };

    const onMove = safe((e: PointerEvent) => {
      if (e.pointerType === "touch") return conceal();
      const first = !shown;
      px = e.clientX;
      py = e.clientY;
      if (first) {
        measureZone();
        classify(e.target as Element | null);
        reveal();
        return;
      }
      dot.style.transform = `translate3d(${px}px,${py}px,0)`;
      if (state !== "button") {
        tx = px;
        ty = py;
      }
      kick();
    });
    const onOver = safe((e: PointerEvent) => {
      if (e.pointerType === "touch" || !shown) return;
      const t = e.target as Element | null;
      if (magnet && t && magnet.contains(t)) return; // moving inside the button: no re-snap, no jitter
      classify(t);
    });
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) conceal(); // left the window
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") root.dataset.down = "1";
    };
    const onUp = () => delete root.dataset.down;
    const refresh = () => {
      measureZone();
      if (state === "button") {
        measureMagnet();
        kick();
      }
      if (!shown) return;
      // Content moved under a still pointer: re-check once the scroll settles.
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        if (!shown) return;
        const t = document.elementFromPoint(px, py);
        if (t !== target) classify(t);
      }, 80);
    };
    const onClick = () => {
      window.setTimeout(() => {
        if (!shown) return;
        measureZone();
        classify(document.elementFromPoint(px, py));
      }, 350);
    };
    const onVisibility = () => {
      if (document.hidden) conceal();
    };

    const enable = () => {
      if (on) return;
      on = true;
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      document.addEventListener("pointerout", onOut, { passive: true });
      document.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      window.addEventListener("scroll", refresh, { passive: true, capture: true });
      window.addEventListener("resize", refresh, { passive: true });
      window.addEventListener("blur", conceal);
      document.addEventListener("click", onClick, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
    };
    const disable = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      window.clearTimeout(scrollTimer);
      conceal();
      delete root.dataset.down;
      attractorAnchor.track = false;
      if (!on) return;
      on = false;
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", refresh, { capture: true });
      window.removeEventListener("resize", refresh);
      window.removeEventListener("blur", conceal);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    const sync = () => (active && mq.matches ? enable() : disable());
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      disable();
    };
  }, [active]);

  return (
    <div ref={rootRef} className="pc-root" data-s="idle" aria-hidden="true">
      <svg className="pc-thread" width="100%" height="100%">
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {[0, 1, 2].map((i) => (
              <rect
                key={i}
                ref={(el) => {
                  if (el) holeRefs.current[i] = el;
                }}
                width="0"
                height="0"
                fill="black"
              />
            ))}
          </mask>
        </defs>
        <line ref={lineRef} mask={`url(#${maskId})`} className="pc-line" style={{ opacity: 0 }} />
      </svg>
      <div ref={ringRef} className="pc-ring">
        <div ref={bodyRef} className="pc-ring-b">
          <span ref={labelRef} className="pc-label" />
        </div>
      </div>
      <div ref={dotRef} className="pc-dot">
        <i />
        <b />
      </div>
    </div>
  );
}
