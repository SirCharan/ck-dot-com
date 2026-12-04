import { yRange, type Pt } from "@/paper/pages/track-record/chartMath";

const W = 120;
const H = 32;

/** Tiny, non-interactive trend line. Decorative: the row it sits in states the figures in text. */
export default function Spark({ points }: { points: Pt[] }) {
  const { lo, hi } = yRange(points.map((p) => p.pct));
  const last = points.length - 1;
  const y = (v: number) => (((hi - v) / (hi - lo)) * (H - 4) + 2).toFixed(1);
  const d = points.map((p, i) => `${i ? "L" : "M"}${((i / last) * W).toFixed(1)} ${y(p.pct)}`).join(" ");
  return (
    <svg className="sx-spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <line x1="0" x2={W} y1={y(0)} y2={y(0)} className="sx-spark-zero" vectorEffect="non-scaling-stroke" />
      <path d={d} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
