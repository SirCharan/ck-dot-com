"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Same condition the CSS uses to show the horizontal flow: wide, precise pointer, motion allowed. */
const FLOW_MQ = "(min-width: 1200px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
function useFlowPin() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(FLOW_MQ);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(FLOW_MQ).matches,
    () => false,
  );
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const win = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

type Step = { label: string; note?: string; line: string; x: number; y: number; labelY?: number };

/**
 * The real pipeline, from the website-creator and website-review skills and the website-build workflow.
 * x,y are the node centre in the 1200x350 diagram.
 */
const STEPS: Step[] = [
  { label: "Interview", note: "one line", line: "A short interview fixes purpose, audience and domain.", x: 50, y: 150 },
  { label: "Research", note: "audience card", line: "Keywords and rival pages decide the page map.", x: 160, y: 150 },
  { label: "Design", note: "MASTER.md", line: "One design language per site, written down first.", x: 270, y: 150 },
  { label: "Scaffold", note: "_template", line: "Copy the template, fill its config, register the project.", x: 380, y: 150 },
  { label: "Build", note: "parallel agents", line: "Agents build each part at once; every phase is verified.", x: 560, y: 120 },
  { label: "Gate", note: "Lighthouse 95", line: "Lighthouse and sitemap checks pass before anything ships.", x: 765, y: 150 },
  { label: "Deploy", note: "Vercel", line: "One deploy, then one live check.", x: 875, y: 150 },
  { label: "Measure", note: "Search Console", line: "GA4 and Search Console show what people search for.", x: 985, y: 150 },
  { label: "Briefs", note: "numbered", line: "Each review ends in numbered briefs I can approve.", x: 1095, y: 150 },
  { label: "Next build", note: "go N", line: "Approve a brief and agents build it, gated again.", x: 827, y: 298 },
];

const LANES = [
  { y: 70, label: "Pages" },
  { y: 120, label: "UI" },
  { y: 180, label: "Languages" },
  { y: 230, label: "Growth" },
];

const SITES = [
  "homeloanscalculator.in",
  "homesloancalculator.in",
  "findmyzodiac.com",
  "luckyvehiclenumber.com",
  "theflamesgame.com",
  "getsolulu.com",
  "ipoallotmentcheck.com",
  "kundliscore.com",
];

const laneD = (y: number) => `M380 150 C 450 150, 480 ${y}, 548 ${y} L572 ${y} C 640 ${y}, 660 150, 705 150`;
const ROUTE_D = `M50 150 L380 150 C 450 150, 480 120, 548 120 L572 120 C 640 120, 660 150, 705 150 L1095 150 C 1095 330, 560 320, 560 242`;

/**
 * Scene 2. The pipeline that turns one idea into a live site and its review. On wide desktop the
 * section pins; scroll draws one hairline path and a vermilion dot travels it. Everywhere else
 * (phones, tablets, reduced motion, no JS) it is a static vertical path with the same steps.
 */
export default function AgentsScene() {
  const pin = useFlowPin();
  const pinRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const sitesRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const line = lineRef.current;
    const sites = sitesRef.current;
    if (!svg || !line || !sites) return;
    const q = <T extends Element>(s: string) => Array.from(svg.querySelectorAll<T>(s));
    const route = svg.querySelector<SVGPathElement>("[data-route]")!;
    const dot = svg.querySelector<SVGCircleElement>("[data-dot]")!;
    const lanes = q<SVGPathElement>("[data-lane]");
    const nodes = q<SVGGElement>("[data-node]");
    const laneNodes = q<SVGGElement>("[data-lanenode]");
    const arrow = svg.querySelector<SVGElement>("[data-arrow]")!;
    const siteItems = Array.from(sites.children) as HTMLElement[];

    const clear = () => {
      [route, ...lanes].forEach((p) => {
        p.style.strokeDasharray = "";
        p.style.strokeDashoffset = "";
      });
      [...nodes, ...laneNodes].forEach((n) => n.querySelectorAll<SVGElement>("[data-s]").forEach((e) => (e.style.opacity = "")));
      dot.style.opacity = "0";
      siteItems.forEach((li) => (li.style.opacity = ""));
      arrow.style.opacity = "";
      line.style.opacity = "";
    };
    if (!pin) {
      clear();
      return;
    }

    const routeLen = route.getTotalLength();
    const laneLens = lanes.map((p) => p.getTotalLength());
    // route length at which each step's node sits (nearest sampled point on the route)
    const samples = 900;
    const pts = Array.from({ length: samples + 1 }, (_, i) => route.getPointAtLength((routeLen * i) / samples));
    const at = STEPS.map((s) => {
      let best = 0;
      let bd = Infinity;
      pts.forEach((p, i) => {
        const d = (p.x - s.x) ** 2 + (p.y - s.y) ** 2;
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      return (routeLen * best) / samples;
    });
    const scaffoldAt = at[3];
    const gateAt = at[5];

    route.style.strokeDasharray = `${routeLen}`;
    lanes.forEach((p, i) => (p.style.strokeDasharray = `${laneLens[i]}`));

    let shown = -2;
    let swap = 0;
    const setLine = (i: number) => {
      if (i === shown) return;
      shown = i;
      window.clearTimeout(swap);
      line.style.opacity = "0";
      swap = window.setTimeout(() => {
        line.textContent = i >= 0 ? STEPS[i].line : "";
        line.style.opacity = i >= 0 ? "1" : "0";
      }, 110);
    };

    const set = (p: number) => {
      const d = routeLen * win(p, 0.02, 0.86);
      route.style.strokeDashoffset = String(routeLen - d);
      const k = ease(win(d, scaffoldAt, gateAt));
      lanes.forEach((l, i) => (l.style.strokeDashoffset = String(laneLens[i] * (1 - k))));
      const pt = route.getPointAtLength(d);
      dot.setAttribute("cx", String(pt.x));
      dot.setAttribute("cy", String(pt.y));
      dot.style.opacity = p > 0.005 ? String(1 - win(p, 0.86, 0.885)) : "0";

      let active = -1;
      at.forEach((a, i) => {
        if (d >= a - 1) active = i;
      });
      if (p < 0.005) active = -1;
      nodes.forEach((n, i) => {
        const passed = i <= active;
        const on = i === active;
        const put = (sel: string, v: number) => n.querySelectorAll<SVGElement>(sel).forEach((e) => (e.style.opacity = String(v)));
        put("[data-s='outline']", passed ? 1 : 0.35);
        put("[data-s='fill']", passed ? 1 : 0);
        put("[data-s='ring']", on ? 1 : 0);
        put("[data-s='label']", on ? 1 : passed ? 0.62 : 0.28);
        put("[data-s='note']", on ? 1 : passed ? 0.6 : 0);
      });
      const buildOn = active >= 4;
      laneNodes.forEach((n) => {
        const here = active === 4;
        n.querySelectorAll<SVGElement>("[data-s='fill']").forEach((e) => (e.style.opacity = buildOn ? "1" : "0"));
        n.querySelectorAll<SVGElement>("[data-s='label']").forEach((e) => (e.style.opacity = here ? "1" : buildOn ? "0.62" : "0"));
        n.querySelectorAll<SVGElement>("[data-s='outline']").forEach((e) => (e.style.opacity = buildOn ? "1" : "0"));
      });
      arrow.style.opacity = String(win(d, routeLen * 0.97, routeLen));
      siteItems.forEach((li, i) => {
        const kk = ease(win(p, 0.87 + (i / siteItems.length) * 0.08, 0.9 + (i / siteItems.length) * 0.08));
        li.style.opacity = String(kk);
      });
      setLine(active);
    };
    set(0);

    const st = ScrollTrigger.create({
      trigger: pinRef.current,
      start: () => `top ${parseFloat(getComputedStyle(document.documentElement).fontSize) * 4}px`,
      end: () => `+=${Math.round(window.innerHeight * 3.2)}`,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => set(self.progress),
    });
    return () => {
      window.clearTimeout(swap);
      st.kill();
      clear();
    };
  }, [pin]);

  return (
    <section className="ph-section ph-agents" aria-labelledby="agents-h">
      <noscript>
        <style>{`.ph-flow-h{display:none!important}.ph-flow-list{position:static!important;width:auto!important;height:auto!important;clip:auto!important;overflow:visible!important}`}</style>
      </noscript>
      <div ref={pinRef} className="ph-pin">
        <div className="ph-wrap ph-flow">
          <header className="ph-flow-head">
            <h2 id="agents-h" className="paper-h2">
              One idea in, a live website out. I have done it eight times.
            </h2>
            <p className="ph-flow-sub">I interview, plan and review. Agents do the building.</p>
          </header>

          <svg
            ref={svgRef}
            viewBox="0 0 1200 350"
            className="ph-flow-h"
            aria-hidden="true"
            focusable="false"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {LANES.filter((l) => l.y !== 120).map((l) => (
              <path key={l.y} data-lane d={laneD(l.y)} />
            ))}
            <path data-route d={ROUTE_D} />
            <path data-arrow d="M554 249 L560 241 L566 249" />

            {LANES.map((l) => (
              <g key={l.y} data-lanenode="">
                <circle data-s="outline" cx="560" cy={l.y} r="5" className="ph-f-node" />
                <circle data-s="fill" cx="560" cy={l.y} r="2.4" fill="currentColor" stroke="none" />
                <text data-s="label" x="560" y={l.y - 12} textAnchor="middle" className="ph-f-label">
                  {l.label}
                </text>
              </g>
            ))}

            {STEPS.map((s, i) => {
              const above = i < 9 && i !== 4;
              const isBuild = i === 4;
              const isLoop = i === 9;
              return (
                <g key={s.label} data-node={String(i)}>
                  {!isBuild && <circle data-s="outline" cx={s.x} cy={s.y} r={i === 5 ? 6 : 5} className="ph-f-node" />}
                  {!isBuild && <circle data-s="fill" cx={s.x} cy={s.y} r="2.4" fill="currentColor" stroke="none" />}
                  <circle data-s="ring" cx={s.x} cy={s.y} r="11" stroke="var(--vermilion)" />
                  <text
                    data-s="label"
                    x={isBuild ? 560 : s.x}
                    y={isBuild ? 14 : isLoop ? s.y + 26 : above ? s.y - 26 : 0}
                    textAnchor="middle"
                    className="ph-f-label"
                  >
                    {s.label}
                  </text>
                  <text
                    data-s="note"
                    x={isBuild ? 560 : s.x}
                    y={isBuild ? 29 : isLoop ? s.y + 41 : s.y - 42}
                    textAnchor="middle"
                    className="ph-f-note"
                  >
                    {s.note}
                  </text>
                </g>
              );
            })}
            <circle data-dot cx="50" cy="150" r="5" className="ph-f-dot" stroke="none" style={{ opacity: 0 }} />
          </svg>

          <p ref={lineRef} className="ph-flow-line ph-flow-h" aria-hidden="true" />

          <ol className="ph-flow-list">
            {STEPS.map((s) => (
              <li key={s.label}>
                <span className="ph-fl-name">
                  {s.label}
                  {s.note ? <span className="ph-fl-note paper-mono"> {s.note}</span> : null}
                </span>
                <span className="ph-fl-line">{s.line}</span>
              </li>
            ))}
          </ol>

          <ul ref={sitesRef} className="ph-sites">
            {SITES.map((d) => (
              <li key={d}>
                <a className="ph-link paper-mono" href={`https://${d}`} target="_blank" rel="noopener noreferrer">
                  {d}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
