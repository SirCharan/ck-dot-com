"use client";

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReplayScript, ReplayStep, ReplayStepKind } from "./types";

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

const DEFAULT_MS: Record<ReplayStepKind, number> = {
  prompt: 2400,
  thinking: 1600,
  tool: 800,
  output: 1300,
  diff: 1800,
  result: 2200,
};

/** Share of a step's time spent streaming text in; the rest is dwell. */
const STREAM_SHARE = 0.8;

const GUTTER: Record<ReplayStepKind, string> = {
  prompt: "you",
  thinking: "think",
  tool: "tool",
  output: "out",
  diff: "diff",
  result: "done",
};

function durationOf(s: ReplayStep) {
  return Math.max(300, s.duration ?? DEFAULT_MS[s.kind]);
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const pad = (n: number) => String(n).padStart(2, "0");
function fmt(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${pad(s % 60)}`;
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduced(cb: () => void) {
  const m = window.matchMedia(REDUCED_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
const getReduced = () => window.matchMedia(REDUCED_QUERY).matches;
const getReducedServer = () => false;

/* ------------------------------------------------------------------ */
/* Step view                                                           */
/* ------------------------------------------------------------------ */

function Caret() {
  return <span className="ar-caret" aria-hidden="true" />;
}

function Lines({
  lines,
  live,
  caret,
  diff,
}: {
  lines: string[];
  live: boolean;
  caret: boolean;
  diff?: boolean;
}) {
  return (
    <>
      {lines.map((line, i) => {
        const last = i === lines.length - 1;
        const mark = diff ? line.charAt(0) : "";
        const cls = diff ? (mark === "+" ? "ar-add" : mark === "-" ? "ar-del" : "ar-ctx") : "";
        return (
          <div key={i} className={`ar-line ${cls} ${live ? "ar-in" : ""}`}>
            {diff ? <span className="ar-mark">{mark === " " ? "" : mark}</span> : null}
            <span>{diff ? line.slice(1) : line || " "}</span>
            {caret && last ? <Caret /> : null}
          </div>
        );
      })}
    </>
  );
}

const StepView = memo(function StepView({
  step,
  p,
  live,
  caret,
}: {
  step: ReplayStep;
  p: number;
  live: boolean;
  caret: boolean;
}) {
  const stream = clamp(p / STREAM_SHARE, 0, 1);
  const typed = (text: string) => text.slice(0, Math.ceil(stream * text.length));
  const lineSlice = () => {
    const all = step.text.split("\n");
    return all.slice(0, Math.max(1, Math.ceil(stream * all.length)));
  };
  const kind = step.kind;

  let body: React.ReactNode;
  switch (kind) {
    case "prompt":
      body = (
        <div className="ar-prompt">
          {typed(step.text)}
          {caret ? <Caret /> : null}
        </div>
      );
      break;
    case "thinking":
      body = (
        <div className="ar-think">
          {typed(step.text)}
          {caret ? <Caret /> : null}
        </div>
      );
      break;
    case "tool":
      body = (
        <div className="ar-tool">
          <span className="ar-chip">{step.label ?? "tool"}</span>
          <span className="ar-args">
            {step.text}
            {caret ? <Caret /> : null}
          </span>
        </div>
      );
      break;
    case "output":
      body = (
        <div className="ar-out">
          <Lines lines={lineSlice()} live={live} caret={caret} />
        </div>
      );
      break;
    case "diff":
      body = (
        <div className="ar-diff">
          {step.label ? <div className="ar-file">{step.label}</div> : null}
          <Lines lines={lineSlice()} live={live} caret={caret} diff />
        </div>
      );
      break;
    case "result":
      body = (
        <div className="ar-result">
          {typed(step.text)}
          {caret ? <Caret /> : null}
        </div>
      );
      break;
  }

  return (
    <div className={`ar-row ar-k-${kind} ${live ? "ar-in" : ""}`}>
      <div className="ar-gutter" aria-hidden="true">
        {GUTTER[kind]}
      </div>
      <div className="ar-body">{body}</div>
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Icons (stroke follows text weight)                                  */
/* ------------------------------------------------------------------ */

const svgProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};
const IconPlay = () => (
  <svg {...svgProps}>
    <path d="M8 5.5v13l10-6.5z" />
  </svg>
);
const IconPause = () => (
  <svg {...svgProps}>
    <path d="M8.5 5.5v13M15.5 5.5v13" />
  </svg>
);
const IconPrev = () => (
  <svg {...svgProps}>
    <path d="M17 5.5v13l-9-6.5zM6 5.5v13" />
  </svg>
);
const IconNext = () => (
  <svg {...svgProps}>
    <path d="M7 5.5v13l9-6.5zM18 5.5v13" />
  </svg>
);
const IconRestart = () => (
  <svg {...svgProps}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 4.5v4h4" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export default function AgentReplay({
  script,
  className,
  label = "Agent session replay",
}: {
  script: ReplayScript;
  className?: string;
  label?: string;
}) {
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getReducedServer);

  const { starts, ends, total } = useMemo(() => {
    let acc = 0;
    const st: number[] = [];
    const en: number[] = [];
    for (const s of script) {
      st.push(acc);
      acc += durationOf(s);
      en.push(acc);
    }
    return { starts: st, ends: en, total: acc };
  }, [script]);
  const n = script.length;

  // Start empty on server and client alike so hydration never flashes the full log;
  // the screen-reader transcript carries the full text regardless.
  const [t, setT] = useState(0);
  const tRef = useRef(0);
  const [inView, setInView] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  const seek = useCallback(
    (ms: number) => {
      let v = clamp(ms, 0, total);
      if (reduced) {
        // No partial steps without motion: snap to the last completed step.
        let snap = 0;
        for (const e of ends) if (e <= v + 1) snap = e;
        v = snap;
      }
      tRef.current = v;
      setT(v);
    },
    [total, ends, reduced],
  );

  // Start from the top when motion is allowed; show everything when it is not.
  useEffect(() => {
    seek(reduced ? total : 0);
    setUserPaused(false);
    stick.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, total]);

  // Auto-play in view, pause out of view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const finished = t >= total;
  const playing = !reduced && inView && !userPaused && !dragging && !finished;

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const next = tRef.current + dt;
      if (next >= total) {
        seek(total);
        return;
      }
      seek(next);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, total, seek]);

  // Keep the newest line in view inside the log only; never scrolls the page.
  useEffect(() => {
    const el = logRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [t]);

  const completed = ends.filter((e) => e <= t + 1).length;
  const started = starts.filter((s) => s < t).length;

  const togglePlay = useCallback(() => {
    if (reduced) return;
    if (tRef.current >= total) {
      seek(0);
      stick.current = true;
      setUserPaused(false);
      return;
    }
    setUserPaused((p) => !p);
  }, [reduced, total, seek]);

  const restart = useCallback(() => {
    stick.current = true;
    seek(0);
    setUserPaused(reduced);
  }, [seek, reduced]);

  const stepNext = useCallback(() => {
    const c = ends.filter((e) => e <= tRef.current + 1).length;
    stick.current = true;
    seek(c < n ? ends[c] : total);
    setUserPaused(true);
  }, [ends, n, total, seek]);

  const stepPrev = useCallback(() => {
    const cur = tRef.current;
    const c = ends.filter((e) => e <= cur + 1).length;
    const partial = cur > (c > 0 ? ends[c - 1] : 0) + 1;
    const idx = partial ? c : Math.max(c - 1, 0);
    stick.current = true;
    seek(idx > 0 ? ends[idx - 1] : 0);
    setUserPaused(true);
  }, [ends, seek]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === " " && target.tagName !== "BUTTON") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepPrev();
    } else if (e.key === "Home" && target.getAttribute("role") === "slider") {
      e.preventDefault();
      seek(0);
      setUserPaused(true);
    } else if (e.key === "End" && target.getAttribute("role") === "slider") {
      e.preventDefault();
      seek(total);
      setUserPaused(true);
    }
  };

  const scrubTo = (clientX: number) => {
    const r = trackRef.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    stick.current = true;
    seek(((clientX - r.left) / r.width) * total);
  };

  const onLogScroll = () => {
    const el = logRef.current;
    if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };

  const frac = total ? t / total : 0;
  const summary = useMemo(() => {
    const first = script.find((s) => s.kind === "prompt")?.text ?? "";
    const last = [...script].reverse().find((s) => s.kind === "result")?.text ?? "";
    return `Replay of an AI coding agent session: ${n} steps, about ${Math.round(total / 1000)} seconds. It starts with the prompt "${first}" and ends with the result "${last}" The full transcript follows.`;
  }, [script, n, total]);

  return (
    <section
      ref={rootRef}
      className={`ar-root ${className ?? ""}`}
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      <style>{CSS}</style>

      <header className="ar-head">
        <span className="ar-title">{label}</span>
        <span className="ar-meta ar-num" aria-hidden="true">
          <span>
            {pad(started)}/{pad(n)}
          </span>
          <span>
            {fmt(t)} / {fmt(total)}
          </span>
        </span>
      </header>

      <div
        ref={logRef}
        className="ar-log"
        role="log"
        aria-live="off"
        aria-label={`${label}: transcript`}
        tabIndex={0}
        onScroll={onLogScroll}
      >
        <div className="ar-sr">
          <p>{summary}</p>
          <ol>
            {script.map((s, i) => (
              <li key={i}>
                {GUTTER[s.kind]}
                {s.label ? ` (${s.label})` : ""}: {s.text}
              </li>
            ))}
          </ol>
        </div>
        <div className="ar-steps" aria-hidden="true">
          {script.map((s, i) => {
            if (!(starts[i] < t)) return null;
            const p = clamp((t - starts[i]) / durationOf(s), 0, 1);
            const active = playing && p < 1;
            return (
              <StepView
                key={i}
                step={s}
                p={p >= 1 ? 1 : p}
                live={active}
                caret={active}
              />
            );
          })}
        </div>
      </div>

      <div className="ar-foot">
        <div
          className="ar-scrub"
          role="slider"
          tabIndex={0}
          aria-label="Replay position"
          aria-valuemin={0}
          aria-valuemax={Math.round(total)}
          aria-valuenow={Math.round(t)}
          aria-valuetext={`Step ${started} of ${n}, ${fmt(t)} of ${fmt(total)}`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            scrubTo(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) scrubTo(e.clientX);
          }}
          onPointerUp={(e) => {
            e.currentTarget.releasePointerCapture(e.pointerId);
            setDragging(false);
          }}
          onPointerCancel={() => setDragging(false)}
        >
          <div ref={trackRef} className="ar-track">
            <div className="ar-fill" style={{ transform: `scaleX(${frac})` }} />
            {starts.slice(1).map((s, i) => (
              <span
                key={i}
                className="ar-tick"
                data-done={s <= t ? "1" : undefined}
                style={{ left: `${(s / total) * 100}%` }}
              />
            ))}
            <div className="ar-head-wrap" style={{ transform: `translateX(${frac * 100}%)` }}>
              <span className="ar-playhead" />
            </div>
          </div>
        </div>

        <div className="ar-controls">
          <button type="button" className="ar-btn" onClick={stepPrev} aria-label="Previous step">
            <IconPrev />
          </button>
          {reduced ? null : (
            <button
              type="button"
              className="ar-btn"
              onClick={togglePlay}
              aria-label={playing ? "Pause" : finished ? "Replay" : "Play"}
            >
              {playing ? <IconPause /> : <IconPlay />}
            </button>
          )}
          <button type="button" className="ar-btn" onClick={stepNext} aria-label="Next step">
            <IconNext />
          </button>
          <button type="button" className="ar-btn" onClick={restart} aria-label="Restart">
            <IconRestart />
          </button>
          <span className="ar-hint">
            {reduced ? "Arrow keys step" : "Space plays, arrows step"}
          </span>
        </div>
      </div>
      <span className="ar-sr" aria-live="off">
        {completed} of {n} steps shown
      </span>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Styles: tokens only, transform and opacity motion, no transition-all */
/* ------------------------------------------------------------------ */

const CSS = `
.ar-root{
  --ar-ease:cubic-bezier(0.23,1,0.32,1);
  background:var(--p-elev);
  border:1px solid var(--p-line);
  border-radius:var(--radius-md);
  color:var(--p-ink);
  font-family:var(--font-mono);
  -webkit-font-smoothing:antialiased;
  overflow:hidden;
  display:flex;flex-direction:column;
  width:100%;max-width:56rem;margin-inline:auto;
}
.ar-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.ar-num{font-variant-numeric:tabular-nums}
.ar-head{display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);
  padding:var(--space-3) var(--space-4);border-bottom:1px solid var(--p-line);
  font-size:0.75rem;letter-spacing:0.04em;text-transform:uppercase;color:var(--p-mute)}
.ar-meta{display:flex;gap:var(--space-4);color:var(--p-mute);white-space:nowrap}
.ar-log{position:relative;height:clamp(18rem,52vh,26rem);overflow-y:auto;overscroll-behavior:contain;
  padding:var(--space-4);font-size:0.8125rem;line-height:1.6;scrollbar-width:thin;
  -webkit-mask-image:linear-gradient(to bottom,transparent 0,var(--p-ink) 1.25rem);mask-image:linear-gradient(to bottom,transparent 0,var(--p-ink) 1.25rem);scrollbar-color:var(--p-line) transparent}
.ar-log:focus-visible,.ar-scrub:focus-visible,.ar-btn:focus-visible{outline:2px solid var(--p-ink);outline-offset:2px}
.ar-log:focus-visible{outline-offset:-4px;border-radius:var(--radius-sm)}
.ar-steps{display:flex;flex-direction:column;gap:var(--space-3)}
.ar-row{display:grid;grid-template-columns:3.25rem minmax(0,1fr);column-gap:var(--space-3)}
@media (min-width:640px){.ar-row{grid-template-columns:4.25rem minmax(0,1fr)}}
.ar-gutter{padding-top:0.2em;font-size:0.6875rem;letter-spacing:0.06em;text-transform:uppercase;color:var(--p-faint);text-align:right;user-select:none}
.ar-body{min-width:0;overflow-wrap:anywhere;white-space:pre-wrap}
.ar-in{animation:ar-in 180ms var(--ar-ease) backwards}
@keyframes ar-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}

.ar-k-prompt{margin-block:var(--space-2)}
.ar-prompt{background:var(--p-bg);border-left:2px solid var(--p-ink);border-radius:0 var(--radius-sm) var(--radius-sm) 0;
  padding:var(--space-2) var(--space-3);font-weight:500;color:var(--p-ink);text-wrap:pretty}
.ar-k-prompt .ar-gutter{color:var(--p-ink)}
.ar-think{color:var(--p-mute);font-size:0.78125rem}
.ar-tool{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--space-2);color:var(--p-ink-2)}
.ar-chip{border:1px solid var(--p-line);border-radius:var(--radius-sm);padding:0 var(--space-2);font-size:0.75rem;font-weight:600;color:var(--p-ink);background:var(--p-bg);white-space:nowrap}
.ar-args{min-width:0;overflow-wrap:anywhere;color:var(--p-ink-2)}
.ar-out{margin-left:var(--space-4);padding-left:var(--space-3);border-left:1px solid var(--p-line);color:var(--p-ink-2)}
.ar-diff{border:1px solid var(--p-line);border-radius:var(--radius-sm);overflow:hidden;background:var(--p-bg)}
.ar-file{padding:var(--space-1) var(--space-3);border-bottom:1px solid var(--p-line);font-size:0.75rem;color:var(--p-mute)}
.ar-diff .ar-line{display:flex;gap:var(--space-2);padding:0 var(--space-3)}
.ar-mark{flex:none;width:1ch;text-align:center}
.ar-add{font-weight:600;color:var(--p-ink);box-shadow:inset 2px 0 0 var(--p-accent)}
.ar-del{color:var(--p-faint)}
.ar-ctx{color:var(--p-mute)}
.ar-k-result{margin-top:var(--space-2);padding-top:var(--space-3);border-top:1px solid var(--p-line)}
.ar-k-result .ar-gutter{color:var(--p-ink)}
.ar-result{font-family:var(--font-display);font-size:1.0625rem;line-height:1.4;color:var(--p-ink);text-wrap:pretty;white-space:normal}
.ar-caret{display:inline-block;width:0.55ch;height:1.05em;margin-left:2px;vertical-align:text-bottom;background:var(--p-accent);animation:ar-blink 1.05s steps(1,end) infinite}
@keyframes ar-blink{50%{opacity:0}}

.ar-foot{border-top:1px solid var(--p-line);padding:0 var(--space-4) var(--space-2)}
.ar-scrub{position:relative;height:44px;display:flex;align-items:center;cursor:pointer;touch-action:none;margin-inline:calc(var(--space-2) * -0.0)}
.ar-track{position:relative;width:100%;height:2px;background:var(--p-line)}
.ar-fill{position:absolute;inset:0;background:var(--p-ink);transform-origin:left center;will-change:transform}
.ar-tick{position:absolute;top:-4px;width:1px;height:10px;background:var(--p-faint);opacity:0.45;pointer-events:none}
.ar-tick[data-done]{opacity:0.9}
.ar-head-wrap{position:absolute;top:0;left:0;width:100%;height:0;will-change:transform;pointer-events:none}
.ar-playhead{position:absolute;left:0;top:-8px;width:2px;height:18px;margin-left:-1px;border-radius:1px;background:var(--p-accent)}
.ar-controls{display:flex;align-items:center;gap:var(--space-1);padding-bottom:var(--space-1)}
.ar-btn{position:relative;width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;
  border:1px solid transparent;border-radius:var(--radius-sm);background:transparent;color:var(--p-ink-2);cursor:pointer;
  transition-property:transform;transition-duration:120ms;transition-timing-function:var(--ar-ease);
  -webkit-tap-highlight-color:transparent;touch-action:manipulation}
.ar-btn:active{transform:scale(0.96)}
@media (hover:hover) and (pointer:fine){.ar-btn:hover{background:var(--p-bg);border-color:var(--p-line);color:var(--p-ink)}}
.ar-hint{margin-left:auto;font-size:0.6875rem;letter-spacing:0.04em;color:var(--p-faint);text-transform:uppercase}
@media (max-width:520px){.ar-hint{display:none}}

@media (prefers-reduced-motion:reduce){
  .ar-in{animation:none}
  .ar-caret{animation:none}
  .ar-btn{transition:none}
}
`;
