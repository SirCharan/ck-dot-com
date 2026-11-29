"use client";

import { useEffect, useRef } from "react";
import { attractorAnchor } from "@/paper/backdrops/attractor/anchor";
import { DESKTOP_MOTION } from "./media";

const INTERACTIVE = "a[href], button, summary, [role='button'], [role='slider']";
const TEXT_INPUT = "input, textarea, select, [contenteditable='true']";
const MAX_ALPHA = 0.5;

/**
 * An ink dot that tracks the pointer exactly. Inside the hero (data-thread-zone) a hairline
 * runs from the dot to a real particle on the attractor, masked out of any
 * data-thread-avoid block (the headline). Elsewhere it is just the dot, which grows over
 * links and shows a short label over data-cursor="Label" elements.
 * Fine pointer, desktop width and motion allowed only. Native cursor stays on text inputs.
 */
export default function Cursor({ active = true }: { active?: boolean }) {
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const holeRefs = useRef<SVGRectElement[]>([]);
  const maskId = "pc-thread-mask";

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MOTION);
    const dot = dotRef.current;
    const label = labelRef.current;
    const line = lineRef.current;
    if (!dot || !label || !line) return;

    let on = false;
    let raf = 0;
    let px = -100, py = -100;
    let ax = 0, ay = 0;
    let alpha = 0;
    let seen = false;
    let mode = "idle";

    const setMode = (m: string, text = "") => {
      if (m === mode && label.textContent === text) return;
      mode = m;
      dot.dataset.mode = m;
      label.dataset.on = m === "label" ? "1" : "0";
      if (m === "label") label.textContent = text;
    };

    const classify = (t: Element | null) => {
      if (!t || !t.closest) return;
      if (t.closest(TEXT_INPUT)) return setMode("text");
      const tagged = t.closest<HTMLElement>("[data-cursor]");
      if (tagged) return setMode("label", tagged.dataset.cursor ?? "");
      if (t.closest(INTERACTIVE)) return setMode("link");
      setMode("idle");
    };

    let n = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      // Scrolling moves content under a still pointer without a pointermove: re-check.
      if (seen && ++n % 6 === 0) classify(document.elementFromPoint(px, py));
      const zone = document.querySelector<HTMLElement>("[data-thread-zone]");
      let inside = false;
      if (zone && seen) {
        const r = zone.getBoundingClientRect();
        inside = px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
      }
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
      }
    };

    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      seen = true;
      dot.style.transform = `translate3d(${px}px,${py}px,0)`;
      label.style.transform = `translate3d(${px}px,${py}px,0)`;
      document.documentElement.dataset.paperCursor = "live";
      classify(e.target as Element | null);
    };
    const leave = () => {
      seen = false;
      delete document.documentElement.dataset.paperCursor;
    };

    const enable = () => {
      if (on) return;
      on = true;
      document.documentElement.classList.add("paper-cursor-on");
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      raf = requestAnimationFrame(frame);
    };
    const disable = () => {
      if (!on) return;
      on = false;
      cancelAnimationFrame(raf);
      attractorAnchor.track = false;
      document.documentElement.classList.remove("paper-cursor-on");
      delete document.documentElement.dataset.paperCursor;
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", leave);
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
    <div className="pc-root" aria-hidden="true">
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
      <span ref={labelRef} className="pc-label" data-on="0" />
      <div ref={dotRef} className="pc-dot" data-mode="idle">
        <i />
      </div>
    </div>
  );
}
