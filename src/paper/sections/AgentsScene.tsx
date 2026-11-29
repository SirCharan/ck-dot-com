"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useDesktopMotion } from "@/paper/motion/media";

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const win = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const STATEMENTS = [
  {
    h: "I plan, agents execute.",
    t: "The main thread interviews me and writes the plan. Subagents do the edits, the builds and the probes.",
  },
  {
    h: "Nothing is done until it passes a gate.",
    t: "Tests, build and lint run first. Then I read the diff of the files that matter.",
  },
  {
    h: "Memory lives in a vault of notes.",
    t: "Every session starts by reading it, so context carries from one day to the next.",
  },
  {
    h: "I look at pixels, not reports.",
    t: "If it renders, I screenshot it and look at it before I call it finished.",
  },
];

const EXEC_Y = [100, 200, 300, 400];

/**
 * Scene 2. A hand-drawn diagram of how I work: a planner, a fan of executors, a gate,
 * a memory store. On desktop the section pins and scroll progress draws it, with one
 * vermilion dot travelling the route. Everywhere else it is shown complete and static.
 * The server HTML is the complete diagram plus a plain-text description.
 */
export default function AgentsScene() {
  const pin = useDesktopMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reveal = (el: Element) => {
      el.removeAttribute("data-armed");
      (el as SVGElement).style.strokeDasharray = "";
      (el as SVGElement).style.strokeDashoffset = "";
      (el as SVGElement).style.opacity = "";
    };
    const all = Array.from(svg.querySelectorAll<SVGGraphicsElement>("[data-a]"));
    if (!pin) {
      all.forEach(reveal);
      const dot = svg.querySelector<SVGElement>("[data-dot]");
      if (dot) dot.style.opacity = "0";
      return;
    }

    const route = svg.querySelector<SVGPathElement>("[data-route]")!;
    const routeLen = route.getTotalLength();
    const dot = svg.querySelector<SVGCircleElement>("[data-dot]")!;
    const items = all.map((el) => {
      const a = parseFloat(el.dataset.a ?? "0");
      const b = parseFloat(el.dataset.b ?? "1");
      const isStroke = el.dataset.kind === "draw";
      const len = isStroke && "getTotalLength" in el ? (el as unknown as SVGGeometryElement).getTotalLength() : 0;
      if (isStroke) el.style.strokeDasharray = `${len}`;
      return { el: el as SVGElement, a, b, isStroke, len };
    });

    const set = (p: number) => {
      for (const it of items) {
        const k = ease(win(p, it.a, it.b));
        if (it.isStroke) it.el.style.strokeDashoffset = String(it.len * (1 - k));
        else it.el.style.opacity = String(k);
      }
      const d = win(p, 0.12, 0.92);
      const pt = route.getPointAtLength(routeLen * d);
      dot.setAttribute("cx", String(pt.x));
      dot.setAttribute("cy", String(pt.y));
      dot.style.opacity = d > 0 && d < 1 ? "1" : p >= 0.92 ? "1" : "0";
    };
    set(0);

    const st = ScrollTrigger.create({
      trigger: pinRef.current,
      start: () => `top ${parseFloat(getComputedStyle(document.documentElement).fontSize) * 4}px`,
      end: () => `+=${Math.round(window.innerHeight * 1.9)}`,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => set(self.progress),
    });
    return () => {
      st.kill();
      all.forEach(reveal);
    };
  }, [pin]);

  const plan = { x: 60, y: 250 };
  const gateX = 470;

  return (
    <section ref={sectionRef} className="ph-section ph-agents" aria-labelledby="agents-h">
      <div ref={pinRef} className="ph-pin">
        <div className="ph-wrap ph-agents-in">
          <div className="ph-agents-copy">
            <h2 id="agents-h" className="paper-h2">
              How I work with agents
            </h2>
            <ul className="ph-statements">
              {STATEMENTS.map((s) => (
                <li key={s.h}>
                  <p className="ph-statement-h">{s.h}</p>
                  <p className="ph-statement-t">{s.t}</p>
                </li>
              ))}
            </ul>
          </div>

          <figure className="ph-agents-fig">
            <svg
              ref={svgRef}
              viewBox="0 0 660 500"
              role="img"
              aria-labelledby="agents-d"
              className="ph-diagram"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
            >
              <title id="agents-d">
                A planner hands work to four subagents. Their results pass a gate, then a look at the
                rendered result. A memory vault feeds back to the planner.
              </title>

              {/* planner */}
              <circle data-a="0" data-b="0.1" data-kind="draw" cx={plan.x} cy={plan.y} r="10" />
              <circle data-a="0.04" data-b="0.1" cx={plan.x} cy={plan.y} r="2.5" fill="currentColor" stroke="none" />
              <text data-a="0.02" data-b="0.12" x={plan.x} y="216" textAnchor="middle" className="ph-d-label">
                Main thread
              </text>
              <text data-a="0.04" data-b="0.14" x={plan.x} y="286" textAnchor="middle" className="ph-d-sub">
                interviews, plans
              </text>

              {/* fan to executors */}
              {EXEC_Y.map((y, i) => (
                <g key={y}>
                  <path
                    data-a={0.1 + i * 0.04}
                    data-b={0.3 + i * 0.04}
                    data-kind="draw"
                    d={`M${plan.x + 10} ${plan.y} C 170 ${plan.y}, 190 ${y}, 294 ${y}`}
                  />
                  <circle data-a={0.26 + i * 0.03} data-b={0.36 + i * 0.03} cx="300" cy={y} r="6" />
                  <path
                    data-a={0.38 + i * 0.03}
                    data-b={0.58 + i * 0.03}
                    data-kind="draw"
                    d={`M306 ${y} C 385 ${y}, 400 ${plan.y}, ${gateX - 8} ${plan.y}`}
                  />
                </g>
              ))}
              <text data-a="0.3" data-b="0.4" x="300" y="68" textAnchor="middle" className="ph-d-label">
                Subagents execute
              </text>

              {/* gate */}
              <path data-a="0.55" data-b="0.68" data-kind="draw" d={`M${gateX - 8} 190 V 310`} />
              <path data-a="0.56" data-b="0.69" data-kind="draw" d={`M${gateX + 8} 190 V 310`} />
              <text data-a="0.6" data-b="0.7" x={gateX} y="150" textAnchor="middle" className="ph-d-label">
                Gate
              </text>
              <text data-a="0.62" data-b="0.72" x={gateX} y="168" textAnchor="middle" className="ph-d-sub">
                tests, build, lint, diff
              </text>

              {/* look at the render */}
              <path data-a="0.7" data-b="0.82" data-kind="draw" d={`M${gateX + 8} ${plan.y} H 568`} />
              <rect data-a="0.78" data-b="0.9" data-kind="draw" x="568" y="236" width="44" height="28" rx="3" />
              <path data-a="0.84" data-b="0.92" data-kind="draw" d="M578 252 l8 -8 l8 6 l10 -10" />
              <text data-a="0.82" data-b="0.92" x="590" y="290" textAnchor="middle" className="ph-d-label">
                Looked at
              </text>

              {/* memory vault */}
              {[432, 444, 456].map((y, i) => (
                <ellipse key={y} data-a={0.6 + i * 0.04} data-b={0.76 + i * 0.04} data-kind="draw" cx="250" cy={y} rx="46" ry="8" />
              ))}
              <path
                data-a="0.7"
                data-b="0.88"
                strokeDasharray="3 5"
                d={`M${plan.x} 300 C ${plan.x} 400, 120 440, 204 444`}
              />
              <path
                data-a="0.74"
                data-b="0.9"
                strokeDasharray="3 5"
                d={`M${gateX} 310 C ${gateX} 420, 360 446, 296 444`}
              />
              <text data-a="0.8" data-b="0.92" x="250" y="488" textAnchor="middle" className="ph-d-label">
                Memory vault
              </text>

              {/* the route the vermilion dot follows */}
              <path
                data-route
                stroke="none"
                d={`M${plan.x + 10} ${plan.y} C 170 ${plan.y}, 190 200, 294 200 L306 200 C 385 200, 400 ${plan.y}, ${gateX - 8} ${plan.y} L568 ${plan.y}`}
              />
              <circle data-dot cx={plan.x} cy={plan.y} r="5" className="ph-d-dot" stroke="none" style={{ opacity: 0 }} />
            </svg>
            <figcaption className="ph-agents-cap">
              The main thread plans and hands tasks to four subagents. Each result passes a gate of
              tests, build and lint, plus a read of the diff, and is then looked at as a rendered
              page. A memory vault of notes feeds back to the main thread between sessions.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
