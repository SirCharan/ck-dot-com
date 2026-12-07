// Builds src/data/drishti-curve.json from Drishti's public signals feed (model book: $10K, $1K per trade).
// Usage: node scripts/build-drishti-curve.mjs
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const res = await fetch("https://www.drishtisignals.in/signals.json", { headers: { "User-Agent": "Mozilla/5.0" } });
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const feed = await res.json();
const ts = feed?.pnl?.timeseries;
if (!Array.isArray(ts) || ts.length === 0) throw new Error("missing pnl.timeseries");
ts.sort((a, b) => (a.t < b.t ? -1 : 1));

// last cumulative figure of each UTC day, as percent of the $10K book (feed is in percent of one $1K trade)
const lastOf = new Map();
for (const p of ts) {
  assert(Number.isFinite(p.cum_pnl_pct), `bad cum_pnl_pct at ${p.t}`);
  lastOf.set(new Date(p.t).toISOString().slice(0, 10), p.cum_pnl_pct / 10);
}
const dates = [...lastOf.keys()].sort();
const raw = dates.map((d) => lastOf.get(d));
const r2 = (n) => Math.round(n * 100) / 100;
const series = dates.map((date, i) => ({ date, pct: r2(raw[i]) }));
const end = dates.at(-1);

const daily = dates.slice(1).map((date, i) => ({ date, dayPct: r2(raw[i + 1] - raw[i]), pct: series[i + 1].pct }));
const active = daily.filter((d) => d.dayPct !== 0);
const winDayPct = Math.round((active.filter((d) => d.dayPct > 0).length / active.length) * 100);

const monthEnd = new Map();
dates.forEach((d, i) => monthEnd.set(d.slice(0, 7), raw[i]));
let prev = 0;
const monthly = [...monthEnd].map(([month, v]) => {
  const pct = r2(v - prev);
  prev = v;
  return { month, pct };
});

let peak = 0;
let maxDrawdown = 0;
for (const v of raw) {
  peak = Math.max(peak, v);
  maxDrawdown = Math.min(maxDrawdown, v - peak);
}
const stats = {
  totalReturn: series.at(-1).pct,
  maxDrawdown: r2(maxDrawdown),
  winDayPct,
  positiveMonths: monthly.filter((m) => m.pct > 0).length,
  months: monthly.length,
};

const feedEnd = ts.at(-1).cum_pnl_pct / 10;
assert(Math.abs(series.at(-1).pct - feedEnd) <= 0.5, `final ${series.at(-1).pct} vs feed ${feedEnd}`);
for (let i = 1; i < series.length; i++) assert(series[i - 1].date < series[i].date, `dates not sorted at ${series[i].date}`);
for (const v of [...raw, ...Object.values(stats)]) assert(Number.isFinite(v), "NaN in output");
console.log("final", series.at(-1).pct, "feed", r2(feedEnd), dates[0], end, series.length, JSON.stringify(stats));

await writeFile(
  path.join(root, "src/data/drishti-curve.json"),
  JSON.stringify({ capturedOn: new Date().toISOString().slice(0, 10), window: { start: dates[0], end }, series, daily, monthly, stats }) + "\n",
);
