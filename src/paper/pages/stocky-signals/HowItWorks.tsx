"use client";

import { useEffect, useRef } from "react";
import { FLOW } from "./data";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Hand-drawn feel: each leg leaves and arrives horizontally, nodes sit at slightly different heights.
const PATH = FLOW.map((s, i) => {
  if (i === 0) return `M${s.x} ${s.y}`;
  const p = FLOW[i - 1];
  return `C${p.x + 100} ${p.y} ${s.x - 100} ${s.y} ${s.x} ${s.y}`;
}).join(" ");

const END = FLOW[FLOW.length - 1];

/**
 * The page's one authored visual. The hairline path and every label are always in the page;
 * with motion allowed, one vermilion dot rides the path as the diagram scrolls through the
 * viewport and each stop fills as the dot reaches it. On phones the same steps are a vertical
 * list. With reduced motion or without JavaScript the diagram is complete and still.
 */
export default function HowItWorks() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const mq = window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)");
    const route = svg.querySelector<SVGPathElement>("[data-route]")!;
    const dot = svg.querySelector<SVGCircleElement>("[data-dot]")!;
    const fills = Array.from(svg.querySelectorAll<SVGElement>("[data-fill]"));
    const total = route.getTotalLength();

    // route length at each stop: nearest of 400 samples
    const pts = Array.from({ length: 401 }, (_, i) => route.getPointAtLength((total * i) / 400));
    const stops = FLOW.map((s) => {
      let best = 0;
      let bd = Infinity;
      pts.forEach((p, i) => {
        const d = (p.x - s.x) ** 2 + (p.y - s.y) ** 2;
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      return (total * best) / 400;
    });

    const place = (p: number) => {
      const d = total * p;
      const pt = route.getPointAtLength(d);
      dot.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
      fills.forEach((f, i) => (f.style.opacity = d >= stops[i] - 1 ? "1" : "0"));
    };
    const rest = () => {
      dot.style.transform = `translate(${END.x}px, ${END.y}px)`;
      fills.forEach((f) => (f.style.opacity = ""));
    };

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = svg.getBoundingClientRect();
      const vh = window.innerHeight;
      place(clamp01((0.85 * vh - r.top) / (0.5 * vh)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const sync = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (mq.matches) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        update();
      } else {
        rest();
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="ss-flow">
      <svg
        ref={svgRef}
        className="ss-flow-svg"
        viewBox="0 0 1000 100"
        aria-hidden="true"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path data-route d={PATH} />
        {FLOW.map((s) => (
          <g key={s.label}>
            <circle cx={s.x} cy={s.y} r="5" className="ss-node" />
            <circle data-fill cx={s.x} cy={s.y} r="2.4" fill="currentColor" stroke="none" className="ss-node-fill" />
          </g>
        ))}
        <circle data-dot r="5.5" className="ss-dot-travel" stroke="none" style={{ transform: `translate(${END.x}px, ${END.y}px)` }} />
      </svg>
      <ol className="ss-steps">
        {FLOW.map((s) => (
          <li key={s.label}>
            <span className="ss-step-name">{s.label}</span>
            <span className="ss-step-line">{s.line}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
