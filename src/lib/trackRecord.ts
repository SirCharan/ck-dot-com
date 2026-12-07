import { inr } from "./format";

// Live Dhan track-record data contract — shared by /track-record and the hero.
// gross = P&L before charges (matches the Dhan app); net = after brokerage/STT.

export type SeriesPt = {
  date: string;
  net: number;
  gross: number;
  cumulative: number;
  grossCumulative: number;
  method?: string;
  /** Rule-based book only (additive; absent until the feed ships it). */
  ruleNet?: number;
  ruleCumulative?: number;
};

/** One day of the rule-based series (the full book minus the excluded discretionary trades). */
export type RuleSeriesPt = {
  date: string;
  net: number;
  gross: number;
  cumulative: number;
  grossCumulative: number;
  method: string;
};

/** What the rule-based headline leaves out. `label` is the feed's own wording. */
export type Exclusions = {
  count: number;
  totalNet: number;
  totalGross: number;
  label: string;
};

export type Metrics = {
  building: boolean;
  have: number;
  need: number;
  activeDays: number;
  cumulative: number | null;
  grossCumulative: number | null;
  sharpeAnnualized: number | null;
  maxDrawdown: number | null;
  maxDrawdownPct: number | null;
  positiveDays: number | null;
  sortino: number | null;
  calmar: number | null;
  profitFactor: number | null;
  expectancy: number | null;
  annualizedReturnPct: number | null;
  volatilityAnnualizedPct: number | null;
  maxWinStreak: number;
  maxLossStreak: number;
  recoveryFactor: number | null;
  note: string;
};

export type Payload = {
  ok: true;
  asOf: string | null;
  provisional: boolean;
  series: SeriesPt[];
  metrics: Metrics;
  /** Additive, not live yet. When all three are present the rule-based book is the headline. */
  ruleSeries?: RuleSeriesPt[];
  metricsRuleBased?: Metrics;
  exclusions?: Exclusions;
  /** `from` is the first day the API publishes — the window start (ISO). */
  meta: { e0: number; from?: string; note: string };
};

export const TRACK_URL =
  process.env.NEXT_PUBLIC_TRACK_RECORD_URL ||
  "https://zerodha-tg-bot.vercel.app/api/dhan/track-record";

/** Capital the track record's percentages are quoted against: Rs 30,00,000 (30 lakh). */
export const CAPITAL_BASE = 3_000_000;

/**
 * The feed quotes percentages against its own base (`meta.e0`). Re-base to CAPITAL_BASE: rupee
 * P&L is untouched, so every percent downstream (curve, return, drawdown %) divides by the new
 * base. Sharpe, Sortino, Calmar and profit factor are scale-free and stay as sent.
 */
export function rebaseCapital(p: Payload): Payload {
  const old = p.meta?.e0 ?? 0;
  if (!(old > 0) || old === CAPITAL_BASE) return p;
  const k = old / CAPITAL_BASE;
  const scale = (m: Metrics): Metrics => ({
    ...m,
    maxDrawdownPct: m.maxDrawdownPct != null ? m.maxDrawdownPct * k : null,
    annualizedReturnPct: m.annualizedReturnPct != null ? m.annualizedReturnPct * k : null,
    volatilityAnnualizedPct: m.volatilityAnnualizedPct != null ? m.volatilityAnnualizedPct * k : null,
  });
  return {
    ...p,
    metrics: p.metrics ? scale(p.metrics) : p.metrics,
    metricsRuleBased: p.metricsRuleBased ? scale(p.metricsRuleBased) : p.metricsRuleBased,
    meta: { ...p.meta, e0: CAPITAL_BASE },
  };
}

export async function getTrackRecord(): Promise<Payload | null> {
  try {
    // Daily cache-bust: the endpoint is CDN-cached (s-maxage 3600); a per-day
    // query key guarantees the first fetch each IST day gets fresh data even if
    // the CDN copy is up to an hour stale at the boundary.
    const d = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
    const url = `${TRACK_URL}${TRACK_URL.includes("?") ? "&" : "?"}d=${d}`;
    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.ok ? rebaseCapital(json as Payload) : null;
  } catch {
    return null;
  }
}

/** Curve value: gross cumulative, falling back to net cumulative. */
export const curveValue = (s: SeriesPt): number => s.grossCumulative ?? s.cumulative;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Window-start label: "2026-08-01" → "1 Aug 2026". Read from `meta.from` so the copy
 * follows the API and cannot drift from the data. Null when the API omits it.
 */
export function formatWindowStart(from?: string | null): string | null {
  const m = from ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(from) : null;
  const month = m ? MONTHS[Number(m[2]) - 1] : undefined;
  return m && month ? `${Number(m[3])} ${month} ${m[1]}` : null;
}

export const pctY = (v: number) => `${v >= 0 ? "+" : ""}${v.toFixed(0)}%`;

export function deriveDhanStats(data: Payload | null) {
  const m = data?.metrics;
  // Ratios show as soon as there is any settled data (no 30-day gate).
  // Individual ratios still null-guard (Sharpe/Sortino need >=2 active days).
  const gated = !m;

  // Headline is RETURN % (capital-based); rupee figures move to the fine print.
  const grossVal = m?.grossCumulative ?? m?.cumulative ?? null;
  const e0 = data?.meta?.e0 ?? 0;
  const retPctStr =
    grossVal != null && e0 > 0 ? `${grossVal >= 0 ? "+" : ""}${((grossVal / e0) * 100).toFixed(1)}%` : "n/a";
  const inrSub =
    grossVal != null
      ? `gross ${inr(grossVal)}${m?.cumulative != null ? ` · net ${inr(m.cumulative)}` : ""}`
      : "";
  const sharpeStr = m?.sharpeAnnualized != null ? m.sharpeAnnualized.toFixed(2) : "n/a";
  const ddStr = !gated && m?.maxDrawdown != null ? inr(-Math.abs(m.maxDrawdown)) : "n/a";
  const winStr = !gated && m?.positiveDays != null ? `${Math.round(m.positiveDays * 100)}%` : "n/a";
  const daysStr = m ? String(m.activeDays) : "n/a";
  const asOfStr = data?.asOf ?? "n/a";
  const since = formatWindowStart(data?.meta?.from);

  const KPIS: { value: string; label: string; sub?: string }[] = [
    { value: retPctStr, label: "Return", sub: inrSub },
    { value: sharpeStr, label: "Sharpe" },
    { value: ddStr, label: "Max drawdown" },
    { value: winStr, label: "Win days" },
    { value: daysStr, label: "Active days" },
    { value: asOfStr, label: "As of" },
  ];

  const RATIOS: { v: string; l: string }[] = !gated && m
    ? [
        { v: m.sortino != null ? m.sortino.toFixed(2) : "n/a", l: "Sortino" },
        { v: m.calmar != null ? m.calmar.toFixed(2) : "n/a", l: "Calmar" },
        { v: m.profitFactor != null ? m.profitFactor.toFixed(2) : "n/a", l: "Profit factor" },
        { v: m.expectancy != null ? inr(m.expectancy) : "n/a", l: "Expectancy / day" },
        { v: m.annualizedReturnPct != null ? `${m.annualizedReturnPct.toFixed(1)}%` : "n/a", l: "Ann. return" },
        { v: m.volatilityAnnualizedPct != null ? `${m.volatilityAnnualizedPct.toFixed(1)}%` : "n/a", l: "Ann. volatility" },
        { v: `${m.maxWinStreak}d`, l: "Win streak" },
        { v: `${m.maxLossStreak}d`, l: "Loss streak" },
        { v: m.recoveryFactor != null ? m.recoveryFactor.toFixed(2) : "n/a", l: "Recovery factor" },
      ]
    : [];

  return { m, gated, e0, grossVal, retPctStr, inrSub, sharpeStr, ddStr, winStr, daysStr, asOfStr, since, KPIS, RATIOS };
}

export type MonthRow = { month: string; label: string; net: number; gross: number; activeDays: number; winDays: number };

/**
 * Per-month totals over settled days. SeriesPt carries no per-point provisional
 * flag; the payload-level `provisional` means the LAST point is the mark-to-market
 * tip, so pass it and that point is skipped. Ascending by month.
 */
export function monthlyRollup(series: SeriesPt[], provisional = false): MonthRow[] {
  const settled = provisional ? series.slice(0, -1) : series;
  const by = new Map<string, MonthRow>();
  for (const s of [...settled].sort((a, b) => a.date.localeCompare(b.date))) {
    const mm = /^(\d{4})-(\d{2})/.exec(s.date);
    const name = mm ? MONTHS[Number(mm[2]) - 1] : undefined;
    if (!mm || !name) continue;
    const key = `${mm[1]}-${mm[2]}`;
    let r = by.get(key);
    if (!r) {
      r = { month: key, label: `${name} ${mm[1]}`, net: 0, gross: 0, activeDays: 0, winDays: 0 };
      by.set(key, r);
    }
    const g = s.gross ?? s.net;
    r.net += s.net;
    r.gross += g;
    r.activeDays += 1;
    if (g > 0) r.winDays += 1;
  }
  return [...by.values()].sort((a, b) => a.month.localeCompare(b.month));
}

export type SelectedRecord = {
  /** True when the rule-based series is the headline record. */
  ruleBased: boolean;
  series: SeriesPt[];
  metrics: Metrics | null;
  exclusions: Exclusions | null;
  /** All trades, gross cumulative in rupees and as % of starting capital (secondary figure). */
  allGross: number | null;
  allReturnPct: number | null;
};

/**
 * Chooses the headline record. Rule-based wins only when the feed sends `exclusions`, a
 * non-empty `ruleSeries` and `metricsRuleBased` together; otherwise the full series and
 * metrics are used exactly as before and no exclusion is reported.
 */
export function selectRecord(data: Payload | null): SelectedRecord {
  if (!data) return { ruleBased: false, series: [], metrics: null, exclusions: null, allGross: null, allReturnPct: null };
  const e0 = data.meta?.e0 ?? 0;
  const last = data.series[data.series.length - 1];
  const allGross = data.metrics?.grossCumulative ?? (last ? curveValue(last) : null);
  const allReturnPct = allGross != null && e0 > 0 ? (allGross / e0) * 100 : null;
  const rule =
    !!data.exclusions && !!data.metricsRuleBased && Array.isArray(data.ruleSeries) && data.ruleSeries.length > 0;
  return rule
    ? {
        ruleBased: true,
        series: data.ruleSeries as SeriesPt[],
        metrics: data.metricsRuleBased as Metrics,
        exclusions: data.exclusions as Exclusions,
        allGross,
        allReturnPct,
      }
    : { ruleBased: false, series: data.series, metrics: data.metrics ?? null, exclusions: null, allGross, allReturnPct };
}

/**
 * The feed's exclusion label as plain sentences for the home scene:
 * "rule-based book; excludes three discretionary option trades" →
 * "Rule-based book. Excludes three discretionary option trades."
 */
export function exclusionSentences(label: string): string {
  return label
    .split(/\s*;\s*/)
    .map((p) => p.trim().replace(/\.$/, ""))
    .filter(Boolean)
    .map((p) => `${p.charAt(0).toUpperCase()}${p.slice(1)}.`)
    .join(" ");
}
