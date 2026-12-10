// Builds src/data/stratzy-curves.json from Stratzy's public algo metrics.
// Usage: node scripts/build-stratzy-curves.mjs [--from <dir of raw <slug>.json captures>]
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";

import { ALGOS, PLANS } from "./stratzy-lineup.mjs";
const CAPTURED_ON = "2026-12-03";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fromIdx = process.argv.indexOf("--from");
const fromDir = fromIdx > -1 ? process.argv[fromIdx + 1] : null;
if (fromIdx > -1 && !fromDir) throw new Error("--from needs a directory");

async function loadSeries(a) {
  let series;
  if (fromDir) {
    series = JSON.parse(await readFile(path.join(fromDir, `${a.slug}.json`), "utf8")).series;
  } else {
    const res = await fetch(`https://stratzy.in/api/web/v2/algo/metrics?advisorId=${a.algoId}`, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) throw new Error(`${a.slug}: HTTP ${res.status}`);
    const book = (await res.json())?.data?.Max?.booksizes;
    if (!book) throw new Error(`${a.slug}: no data.Max.booksizes`);
    series = Object.entries(book).map(([d, value]) => {
      const [dd, mm, yyyy] = d.split("/");
      return { date: `${yyyy}-${mm}-${dd}`, value: Number(value) };
    });
    await new Promise((r) => setTimeout(r, 500));
  }
  if (!Array.isArray(series) || series.length === 0) throw new Error(`${a.slug}: missing or empty series`);
  series.sort((x, y) => (x.date < y.date ? -1 : 1));
  assert.equal(series[0].value, a.maxAllocation, `${a.slug}: first booksize is not the max allocation`);
  for (const p of series) assert(Number.isFinite(p.value), `${a.slug}: bad value on ${p.date}`);
  return series;
}

// value at date, using the latest point on or before it; null if none
function at(series, date) {
  let v = null;
  for (const p of series) {
    if (p.date <= date) v = p.value;
    else break;
  }
  return v;
}

const data = {};
for (const a of ALGOS) data[a.slug] = { ...a, series: await loadSeries(a) };

const r2 = (n) => Math.round(n * 100) / 100;
const plans = {};
for (const [planSlug, members] of Object.entries(PLANS)) {
  const ms = members.map((s) => data[s]);
  const start = ms.map((m) => m.series[0].date).sort().at(-1);
  const base = ms.map((m) => at(m.series, start));
  const dates = [...new Set(ms.flatMap((m) => m.series.map((p) => p.date)).filter((d) => d >= start))].sort();
  const maxAllocation = ms.reduce((s, m) => s + m.maxAllocation, 0);
  const raw = dates.map((date) => ms.reduce((s, m, i) => s + (at(m.series, date) - base[i]), 0) / maxAllocation * 100);
  const series = dates.map((date, i) => ({ date, pct: r2(raw[i]) }));
  const end = dates.at(-1);

  // daily log: change versus the previous day, in points of the same base
  const daily = dates.slice(1).map((date, i) => ({ date, dayPct: r2(raw[i + 1] - raw[i]), pct: series[i + 1].pct }));
  const active = daily.filter((d) => d.dayPct !== 0);
  const winDayPct = Math.round((active.filter((d) => d.dayPct > 0).length / active.length) * 100);

  // monthly: month-end level minus the previous month-end level (the first month starts at 0)
  const lastOf = new Map();
  dates.forEach((d, i) => lastOf.set(d.slice(0, 7), raw[i]));
  let prev = 0;
  const monthly = [...lastOf].map(([month, v]) => {
    const pct = r2(v - prev);
    prev = v;
    return { month, pct };
  });

  // max drawdown: deepest fall from a prior peak of the curve (which starts at 0)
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

  // checks
  const indep = ms.reduce((s, m, i) => s + (at(m.series, end) - base[i]), 0);
  assert.equal(series.at(-1).pct, r2((indep / maxAllocation) * 100), `${planSlug}: final pct mismatch`);
  for (let i = 1; i < series.length; i++) assert(series[i - 1].date < series[i].date, `${planSlug}: dates not strictly sorted at ${series[i].date}`);
  assert(series.length > 1, `${planSlug}: series too short`);
  for (const v of [...raw, ...monthly.map((m) => m.pct), ...Object.values(stats)]) assert(Number.isFinite(v), `${planSlug}: NaN in output`);
  const monthSum = monthly.reduce((s, m) => s + m.pct, 0);
  assert(Math.abs(monthSum - series.at(-1).pct) <= 0.005 * monthly.length + 1e-9, `${planSlug}: monthly sum ${monthSum} vs series end ${series.at(-1).pct}`);
  plans[planSlug] = { window: { start: dates[0], end }, series, daily, monthly, stats };
  console.log(planSlug, dates[0], end, series.length, JSON.stringify(stats));
}
assert.deepEqual(Object.keys(plans).sort(), Object.keys(PLANS).sort(), "plans missing");
assert.equal(Object.keys(plans).length, 4, "expected four plans");

await writeFile(path.join(root, "src/data/stratzy-curves.json"), JSON.stringify({ capturedOn: CAPTURED_ON, plans }) + "\n");
