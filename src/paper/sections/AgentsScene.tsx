"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ALL_STAGES, LANES, LOOPS, PHASES, ROLES, agentLayout, isFan, labelLines, roleText, stageLayout, type Stage } from "./agentsFlow";

gsap.registerPlugin(ScrollTrigger);

/** Same condition the CSS uses to show the drawn flow: wide, precise pointer, motion allowed. */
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

const S = stageLayout();
const A = agentLayout(S.W, S.H);
const W = S.W;
const H = Math.max(S.H, A.H);
const PHASE_OF = Object.fromEntries(ALL_STAGES.map((s) => [s.id, PHASES.find((p) => p.steps.flat().includes(s))!.id]));
const PAUSE = 40; // viewBox units the dot rests on each node
const SLOT = 70; // stagger between parallel agents leaving a split

type View = "stage" | "agent";

const Meta = ({ s }: { s: Stage }) => (
  <>
    <span className="ph-fl-note paper-mono"> {s.art}</span>
    {s.agents ? <span className="ph-fl-agents paper-mono"> · {s.agents}</span> : null}
  </>
);

/**
 * Scene 2. The pipeline that turns one idea into a live site and keeps improving it, in two views of
 * the same data: by stage (one spine, phases fanning out into parallel agents, two loops back) and by
 * agent (swimlanes). On wide desktop the section pins and scroll drives both views. Everywhere else
 * (phones, tablets, touch, reduced motion, no JS) both views are text lists with the same content.
 */
export default function AgentsScene() {
  const pin = useFlowPin();
  const [view, setView] = useState<View>("stage");
  const viewRef = useRef<View>("stage");
  const refresh = useRef<() => void>(() => {});
  const pinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<SVGSVGElement>(null);
  const agentRef = useRef<SVGSVGElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const sitesRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    viewRef.current = view;
    refresh.current();
  }, [view]);

  useEffect(() => {
    const svg = stageRef.current;
    const asvg = agentRef.current;
    const line = lineRef.current;
    const sites = sitesRef.current;
    if (!svg || !asvg || !line || !sites) return;
    const q = <T extends Element>(root: Element, s: string) => Array.from(root.querySelectorAll<T>(s));
    const edges = q<SVGPathElement>(svg, "[data-edge]");
    const dots = q<SVGCircleElement>(svg, "[data-edot]");
    const nodes = q<SVGGElement>(svg, "[data-node]");
    const bands = q<SVGGElement>(svg, "[data-band]");
    const tips = q<SVGElement>(svg, "[data-tip]");
    const loopLabels = q<SVGElement>(svg, "[data-looplabel]");
    const cols = q<SVGGElement>(asvg, "[data-acol]");
    const siteItems = Array.from(sites.children) as HTMLElement[];

    const clear = () => {
      edges.forEach((p) => {
        p.style.strokeDasharray = "";
        p.style.strokeDashoffset = "";
      });
      [...nodes, ...bands].forEach((n) => q<SVGElement>(n, "[data-s]").forEach((e) => (e.style.opacity = "")));
      [...dots, ...tips, ...loopLabels, ...cols].forEach((e) => (e.style.opacity = ""));
      siteItems.forEach((li) => (li.style.opacity = ""));
      line.style.opacity = "";
      refresh.current = () => {};
    };
    if (!pin) {
      clear();
      return;
    }

    // Timeline in viewBox units: every node is reached at the latest arrival over its incoming edges.
    const len = edges.map((p) => p.getTotalLength());
    const arrive: Record<string, number> = {};
    const leave: Record<string, number> = {};
    const t0 = edges.map(() => 0);
    const ids = nodes.map((n) => n.dataset.node!);
    arrive[ids[0]] = 0;
    leave[ids[0]] = PAUSE;
    ids.slice(1).forEach((id) => {
      let a = 0;
      edges.forEach((e, i) => {
        if (e.dataset.to !== id || e.dataset.kind !== "main") return;
        t0[i] = leave[e.dataset.from!] + Number(e.dataset.i) * SLOT;
        a = Math.max(a, t0[i] + len[i]);
      });
      arrive[id] = a;
      leave[id] = a + PAUSE;
    });
    let end = 0;
    edges.forEach((e, i) => {
      if (e.dataset.kind !== "main") t0[i] = leave[e.dataset.from!];
      end = Math.max(end, t0[i] + len[i]);
    });
    edges.forEach((p, i) => (p.style.strokeDasharray = `${len[i]}`));

    let shown = "";
    let swap = 0;
    const setLine = (text: string) => {
      if (text === shown) return;
      shown = text;
      window.clearTimeout(swap);
      line.style.opacity = "0";
      swap = window.setTimeout(() => {
        line.textContent = text;
        line.style.opacity = text ? "1" : "0";
      }, 110);
    };

    let lastP = 0;
    const set = (p: number) => {
      lastP = p;
      const T = end * win(p, 0.02, 0.9);
      const started = p > 0.005;
      edges.forEach((e, i) => {
        const k = clamp01((T - t0[i]) / len[i]);
        e.style.strokeDashoffset = String(len[i] * (1 - k));
        const dot = dots[i];
        if (!dot) return;
        // the dot rides its edge, then waits at the far end until the next edge leaves
        const on = started && T > t0[i] && T < t0[i] + len[i] + PAUSE && T < end;
        dot.style.opacity = on ? "1" : "0";
        if (on) {
          const pt = e.getPointAtLength(len[i] * k);
          dot.setAttribute("cx", String(pt.x));
          dot.setAttribute("cy", String(pt.y));
        }
      });
      let active = "";
      let best = -1;
      ids.forEach((id) => {
        if (started && T >= arrive[id] && arrive[id] >= best) {
          best = arrive[id];
          active = id;
        }
      });
      nodes.forEach((n, i) => {
        const passed = started && T >= arrive[ids[i]];
        const on = ids[i] === active;
        const put = (sel: string, v: number) => q<SVGElement>(n, sel).forEach((e) => (e.style.opacity = String(v)));
        put("[data-s='outline']", passed ? 1 : 0.35);
        put("[data-s='fill']", passed ? 1 : 0);
        put("[data-s='ring']", on ? 1 : 0);
        put("[data-s='label']", on ? 1 : passed ? 0.7 : 0.32);
        put("[data-s='note']", on ? 1 : passed ? 0.7 : 0.32);
      });
      const phase = active ? PHASE_OF[active] : "";
      bands.forEach((b) => q<SVGElement>(b, "[data-s]").forEach((e) => (e.style.opacity = !phase || b.dataset.band === phase ? "1" : "0.45")));
      const loopsOn = clamp01((T - t0[edges.length - 1]) / 60);
      tips.forEach((t) => (t.style.opacity = String(win(T, end - 30, end))));
      loopLabels.forEach((t) => (t.style.opacity = String(loopsOn)));
      cols.forEach((c) => (c.style.opacity = !phase || c.dataset.acol === phase ? "1" : "0.38"));
      siteItems.forEach((li, i) => {
        const k = ease(win(p, 0.9 + (i / siteItems.length) * 0.06, 0.92 + (i / siteItems.length) * 0.06));
        li.style.opacity = String(k);
      });
      if (viewRef.current === "agent") setLine(phase ? PHASES.find((x) => x.id === phase)!.line : "");
      else if (started && T >= t0[edges.length - 2] && T > leave.briefs) setLine(LOOPS[0].line);
      else setLine(active ? ALL_STAGES.find((s) => s.id === active)!.line : "");
    };
    set(0);
    refresh.current = () => set(lastP);

    const st = ScrollTrigger.create({
      trigger: pinRef.current,
      start: () => `top ${parseFloat(getComputedStyle(document.documentElement).fontSize) * 4}px`,
      end: () => `+=${Math.round(window.innerHeight * 4)}`,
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

  const svgProps = {
    viewBox: `0 0 ${W} ${H}`,
    "aria-hidden": true,
    focusable: "false",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;

  return (
    <section className="ph-section ph-agents" aria-labelledby="agents-h">
      <noscript>
        <style>{`.ph-flow-h{display:none!important}.ph-flow-list{position:static!important;width:auto!important;height:auto!important;clip:auto!important;overflow:visible!important;white-space:normal!important;margin-top:3rem!important}`}</style>
      </noscript>
      <div ref={pinRef} className="ph-pin">
        <div className="ph-wrap ph-flow">
          <header className="ph-flow-head">
            <h2 id="agents-h" className="paper-h2">
              One idea in, a live website out. Eight are live.
            </h2>
            <div className="ph-flow-aside">
              <p className="ph-flow-sub">I interview, plan and review. Agents do the building.</p>
              <div className="ph-flow-toggle ph-flow-h" role="group" aria-label="Diagram view">
                {(["stage", "agent"] as const).map((v) => (
                  <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
                    {v === "stage" ? "By stage" : "By agent"}
                  </button>
                ))}
              </div>
            </div>
          </header>

          <div className="ph-flow-views ph-flow-h" data-view={view}>
            <svg ref={stageRef} {...svgProps} className="ph-flow-svg" data-v="stage">
              {S.bands.map((b) => (
                <g key={b.id} data-band={b.id}>
                  <text data-s="h" x={b.x0} y={14} className="ph-f-phase">
                    {b.name.toUpperCase()}
                  </text>
                  <line data-s="r" x1={b.x0} x2={b.x1} y1={24} y2={24} className="ph-f-rule" />
                </g>
              ))}
              {S.edges.map((e) => (
                <path key={e.id} d={e.d} data-edge={e.id} data-from={e.from} data-to={e.to} data-kind={e.kind} data-i={e.i} className={e.kind === "loop2" ? "ph-f-quiet" : undefined} />
              ))}
              {S.loopTips.map((t, i) => (
                <path key={i} data-tip d={`M${t.x - 4} ${t.y + 5} L${t.x} ${t.y} L${t.x + 4} ${t.y + 5}`} className={t.main ? undefined : "ph-f-quiet"} />
              ))}
              {S.loopLabels.map((l, i) => (
                <text key={i} data-looplabel x={l.x} y={l.y} textAnchor={l.anchor} className={l.main ? "ph-f-loop" : "ph-f-loop ph-f-loop2"}>
                  {l.text}
                </text>
              ))}
              {S.nodes.map((n) => (
                <g key={n.id} data-node={n.id}>
                  <circle data-s="outline" cx={n.x} cy={n.y} r={n.check ? 7 : 5} className="ph-f-node" />
                  {n.check ? (
                    <path data-s="fill" d={`M${n.x - 3} ${n.y} L${n.x - 0.8} ${n.y + 2.4} L${n.x + 3.2} ${n.y - 2.6}`} strokeWidth={1.4} />
                  ) : (
                    <circle data-s="fill" cx={n.x} cy={n.y} r="2.4" fill="currentColor" stroke="none" />
                  )}
                  <circle data-s="ring" cx={n.x} cy={n.y} r="11" stroke="var(--p-accent)" />
                  <text data-s="label" x={n.x} y={n.y - 14 - (labelLines(n.label).length - 1) * 14} textAnchor="middle" className="ph-f-label">
                    {labelLines(n.label).map((l, i) => (
                      <tspan key={l} x={n.x} dy={i ? 14 : 0}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                  <g data-s="note">
                    <text x={n.x} y={n.y + 20} textAnchor="middle" className="ph-f-note">
                      {n.art}
                    </text>
                    {n.agents ? (
                      <text x={n.x} y={n.y + 32} textAnchor="middle" className="ph-f-count">
                        {n.agents}
                      </text>
                    ) : null}
                  </g>
                </g>
              ))}
              {S.edges.map((e) =>
                e.kind === "loop2" ? null : <circle key={e.id} data-edot r="4.5" className="ph-f-dot" stroke="none" style={{ opacity: 0 }} />,
              )}
            </svg>

            <svg ref={agentRef} {...svgProps} className="ph-flow-svg" data-v="agent">
              {A.cols.map((c) => (
                <text key={c.id} x={c.x + 7} y={14} className="ph-f-phase">
                  {c.name.toUpperCase()}
                </text>
              ))}
              {A.lanes.map((l) => (
                <g key={l.id}>
                  <line x1={0} x2={W} y1={l.top} y2={l.top} className="ph-f-rule" />
                  <text x={0} y={l.mid - (l.id === "ck" ? -4 : 2)} className={l.id === "ck" ? "ph-f-lane ph-f-lane-ck" : "ph-f-lane"}>
                    {l.name}
                  </text>
                  {l.id === "ck" ? null : (
                    <text x={0} y={l.mid + 12} className="ph-f-count">
                      {l.count} {l.count === 1 ? "role" : "roles"}
                    </text>
                  )}
                </g>
              ))}
              <line x1={0} x2={W} y1={A.lanes[A.lanes.length - 1].top + A.lanes[A.lanes.length - 1].h} y2={A.lanes[A.lanes.length - 1].top + A.lanes[A.lanes.length - 1].h} className="ph-f-rule" />
              {A.cols.map((c) => (
                <g key={c.id} data-acol={c.id}>
                  <line x1={c.x} x2={c.x} y1={A.lanes[0].top} y2={A.lanes[A.lanes.length - 1].top + A.lanes[A.lanes.length - 1].h} className="ph-f-rule ph-f-rule-v" />
                  {A.ck
                    .filter((k) => k.phase === c.id)
                    .map((k) => (
                      <text key={k.phase} x={k.x - 8} y={k.y + 4} className="ph-f-ck">
                        {k.text}
                      </text>
                    ))}
                  {A.marks
                    .filter((m) => m.phase === c.id)
                    .map((m) => (
                      <g key={m.name + m.lane}>
                        {m.per ? (
                          [0, 4.5, 9].map((dx) => <circle key={dx} cx={m.cx + dx} cy={m.cy} r="2.6" className="ph-f-node ph-f-mark" />)
                        ) : (
                          <circle cx={m.cx} cy={m.cy} r="3" className="ph-f-node ph-f-mark" />
                        )}
                        <text x={m.tx} y={m.cy + 3.8} className="ph-f-role">
                          {m.text}
                        </text>
                      </g>
                    ))}
                  {A.handoffs
                    .filter((h) => h.phase === c.id)
                    .map((h) => (
                      <g key={h.id} className="ph-f-hand">
                        <path d={h.d} />
                        <path
                          d={
                            h.tip.r
                              ? `M${h.tip.x - 4.5} ${h.tip.y - 3.5} L${h.tip.x} ${h.tip.y} L${h.tip.x - 4.5} ${h.tip.y + 3.5}`
                              : `M${h.tip.x - 3.5} ${h.tip.y - h.tip.dir * 4.5} L${h.tip.x} ${h.tip.y} L${h.tip.x + 3.5} ${h.tip.y - h.tip.dir * 4.5}`
                          }
                        />
                      </g>
                    ))}
                </g>
              ))}
              <text x={A.backLabel.x} y={A.backLabel.y} className="ph-f-loop">
                {LOOPS[0].label}
              </text>
              <text x={A.total.x} y={A.total.y} textAnchor="end" className="ph-f-total">
                {ROLES.length} agent roles · stacked marks run one per family, locale, site or phase
              </text>
            </svg>
          </div>

          <p ref={lineRef} className="ph-flow-line ph-flow-h" aria-hidden="true" />

          <div className="ph-flow-list">
            <h3 className="ph-fl-h">By stage</h3>
            <ol className="ph-fl-phases">
              {PHASES.map((p) => (
                <li key={p.id}>
                  <p className="ph-fl-phase paper-mono">{p.name}</p>
                  <ol className="ph-fl-steps">
                    {p.steps.flatMap((s) =>
                      (isFan(s) ? s : [s]).map((st, i, arr) => (
                        <li key={st.id}>
                          <span className="ph-fl-name">
                            {st.label}
                            <Meta s={st} />
                          </span>
                          <span className="ph-fl-line">
                            {isFan(s) && i === 0 ? `Runs in parallel with the next ${arr.length - 1 === 1 ? "one" : arr.length - 1}. ` : ""}
                            {st.line}
                          </span>
                        </li>
                      )),
                    )}
                  </ol>
                </li>
              ))}
            </ol>
            <p className="ph-fl-loop">
              Then it loops. {LOOPS[0].line} That improves the product. {LOOPS[1].line} That improves the cycle.
            </p>
            <h3 className="ph-fl-h">By agent: {ROLES.length} roles</h3>
            <dl className="ph-fl-lanes">
              {LANES.map((l) => {
                const rs = ROLES.filter((r) => r.lane === l.id);
                return (
                  <div key={l.id}>
                    <dt>
                      {l.name}
                      {rs.length ? <span className="ph-fl-agents paper-mono"> · {rs.length} {rs.length === 1 ? "role" : "roles"}</span> : null}
                    </dt>
                    <dd>
                      {l.does}
                      {rs.length ? <span className="ph-fl-note paper-mono"> {rs.map(roleText).join(", ")}</span> : null}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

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
