"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useDesktopMotion, REDUCED } from "@/paper/motion/media";

gsap.registerPlugin(ScrollTrigger);

export interface CurveFigures {
  ret: number;
  sharpe: number | null;
  dd: number | null;
}

const W = 1000;
const H = 420;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const signed = (v: number, d = 1) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(d)}%`;

/**
 * Scene 3. The equity curve as a percentage return, stroke-drawn by scroll while the section
 * is pinned (desktop). Mobile draws it once when visible; reduced motion shows it complete.
 * Server HTML is the finished curve and the final figures.
 */
export default function CurveScene({
  points,
  figures,
  startLabel,
  endLabel,
  head,
  foot,
}: {
  points: number[];
  figures: CurveFigures;
  startLabel: string;
  endLabel: string;
  head: React.ReactNode;
  foot: React.ReactNode;
}) {
  const pin = useDesktopMotion();
  const pinRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const lo = Math.min(0, ...points);
  const hi = Math.max(0, ...points);
  const span = hi - lo || 1;
  const padT = 0.1 * span;
  const yOf = (v: number) => H - ((v - lo) / (span + padT)) * H;
  const xOf = (i: number) => (i / (points.length - 1)) * W;
  const d = points.map((v, i) => `${i ? "L" : "M"}${xOf(i).toFixed(1)} ${yOf(v).toFixed(1)}`).join(" ");
  const last = points[points.length - 1];
  const dotX = (xOf(points.length - 1) / W) * 100;
  const dotY = (yOf(last) / H) * 100;
  const zeroY = (yOf(0) / H) * 100;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const path = root.querySelector<SVGPathElement>("[data-curve]")!;
    const len = path.getTotalLength();
    const figEls = Array.from(root.querySelectorAll<HTMLElement>("[data-fig]"));
    const tip = root.querySelector<HTMLElement>("[data-tip]")!;
    const reduced = window.matchMedia(REDUCED).matches;

    const finalText = () => {
      path.style.strokeDasharray = "";
      path.style.strokeDashoffset = "";
      tip.style.opacity = "";
      figEls.forEach((el) => (el.textContent = el.dataset.final ?? ""));
    };
    if (reduced) return finalText;

    // The scrubbed (pinned) scene draws the curve only; its figures keep the real final text.
    // In the one-shot narrow version they start from 40 percent of the value, never zero.
    const set = (p: number, figures = false) => {
      const k = ease(clamp01(p / 0.85));
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = String(len * (1 - k));
      tip.style.opacity = p >= 0.93 ? "1" : "0";
      if (!figures) return;
      for (const el of figEls) {
        const target = parseFloat(el.dataset.value ?? "0");
        const dec = parseInt(el.dataset.dec ?? "1", 10);
        const v = target * (0.4 + 0.6 * k);
        el.textContent =
          el.dataset.kind === "pct" ? signed(v, dec) : v.toFixed(dec);
      }
      if (p >= 1) figEls.forEach((el) => (el.textContent = el.dataset.final ?? ""));
    };

    if (pin) {
      set(0);
      const st = ScrollTrigger.create({
        trigger: pinRef.current,
        start: () => `top ${parseFloat(getComputedStyle(document.documentElement).fontSize) * 4}px`,
        end: () => `+=${Math.round(window.innerHeight * 1.6)}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => set(self.progress),
      });
      return () => {
        st.kill();
        finalText();
      };
    }

    // Touch and narrow: draw once when it scrolls into view. Nothing is reset on mount, so
    // the figures show their final text until the draw actually starts.
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    const state = { p: 0 };
    let tween: gsap.core.Tween | null = null;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        tween = gsap.to(state, {
          p: 1,
          duration: 1.9,
          ease: "power1.out",
          onUpdate: () => set(state.p, true),
          onInterrupt: finalText,
          onComplete: finalText,
        });
      },
      { threshold: 0.4 },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      tween?.kill();
      finalText();
    };
  }, [pin, points]);

  const figs: { key: string; label: string; value: number; dec: number; kind: "pct" | "num"; final: string }[] = [
    { key: "ret", label: "Total return", value: figures.ret, dec: 1, kind: "pct", final: signed(figures.ret) },
  ];
  if (figures.sharpe != null)
    figs.push({ key: "sharpe", label: "Sharpe, annualised", value: figures.sharpe, dec: 2, kind: "num", final: figures.sharpe.toFixed(2) });
  if (figures.dd != null)
    figs.push({ key: "dd", label: "Max drawdown", value: -Math.abs(figures.dd), dec: 1, kind: "pct", final: signed(-Math.abs(figures.dd)) });

  return (
    <div ref={pinRef} className="ph-pin ph-curve-pin">
      {head}
      <div ref={rootRef} className="ph-wrap ph-curve-in">
        <div className="ph-curve-plot">
          <div className="ph-curve-box">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`Equity curve, return in percent, ${startLabel} to ${endLabel}, ending at ${signed(last)}`} className="ph-curve-svg">
              <line x1="0" x2={W} y1={yOf(0)} y2={yOf(0)} className="ph-curve-zero" vectorEffect="non-scaling-stroke" />
              <path data-curve d={d} className="ph-curve-line" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="ph-curve-axis paper-mono" style={{ top: `${zeroY}%` }}>
              0%
            </span>
            <div data-tip className="ph-curve-tip" style={{ left: `${dotX}%`, top: `${dotY}%` }}>
              <span className="ph-curve-dot" />
              <span className="ph-curve-val paper-mono">{signed(last)}</span>
            </div>
          </div>
          <p className="ph-curve-dates paper-mono">
            <span>{startLabel}</span>
            <span>{endLabel}</span>
          </p>
        </div>

        <dl className="ph-figs">
          {figs.map((f) => (
            <div key={f.key} className="ph-fig">
              <dt>{f.label}</dt>
              <dd
                className="paper-mono"
                data-fig={f.key}
                data-value={f.value}
                data-dec={f.dec}
                data-kind={f.kind}
                data-final={f.final}
              >
                {f.final}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {foot}
    </div>
  );
}
