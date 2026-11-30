// Builds src/data/stratzy-curves.json from Stratzy's public algo metrics.
// Usage: node scripts/build-stratzy-curves.mjs [--from <dir of raw <slug>.json captures>]
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";

const ALGOS = [
  { slug: "burst-rr-1-2-25percent-sl", name: "Burst RR 1:2 (25% SL)", algoId: "685848b09edddcb829103b9b", maxAllocation: 300000 },
  { slug: "skewhunter-tsl", name: "SkewHunter TSL", algoId: "683c633ced2623775f750344", maxAllocation: 500000 },
  { slug: "iv-imbalance-credit-spread-overnight", name: "IV-Imbalance Credit Spread Overnight", algoId: "687d0a309107a80e07401e5d", maxAllocation: 320000 },
  { slug: "zen-credit-spread-overnight", name: "Zen Credit Spread Overnight", algoId: "68596cd26aa2cba24bbb67da", maxAllocation: 320000 },
  { slug: "convex-credit-spread-overnight", name: "Convex Credit Spread Overnight", algoId: "68b09f187df2142799a9fa82", maxAllocation: 320000 },
  { slug: "vega-shift-credit-spread-expiry", name: "Vega-Shift Credit Spread Expiry", algoId: "692581dc0397e05e57273de1", maxAllocation: 320000 },
  { slug: "delta-rotation-credit-spread-expiry", name: "Delta-Rotation Credit Spread Expiry", algoId: "692811d5b3dc6cfbe85053a2", maxAllocation: 320000 },
];
const PLANS = {
  "option-buying": ["burst-rr-1-2-25percent-sl", "skewhunter-tsl"],
  "option-selling": ["iv-imbalance-credit-spread-overnight", "zen-credit-spread-overnight", "convex-credit-spread-overnight", "vega-shift-credit-spread-expiry", "delta-rotation-credit-spread-expiry"],
  "all-three": ALGOS.map((a) => a.slug),
};
const SOURCE = "Stratzy published algo performance (stratzy.in), cumulative on maximum allocation, before brokerage and slippage";
const CAPTURED_ON = "2026-11-30";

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

const plans = {};
for (const [planSlug, members] of Object.entries(PLANS)) {
  const ms = members.map((s) => data[s]);
  const start = ms.map((m) => m.series[0].date).sort().at(-1);
  const base = ms.map((m) => at(m.series, start));
  const dates = [...new Set(ms.flatMap((m) => m.series.map((p) => p.date)).filter((d) => d >= start))].sort();
  const maxAllocation = ms.reduce((s, m) => s + m.maxAllocation, 0);
  const series = dates.map((date) => {
    const pnl = ms.reduce((s, m, i) => s + (at(m.series, date) - base[i]), 0);
    return { date, pct: Math.round((pnl / maxAllocation) * 10000) / 100 };
  });
  // checks
  const end = dates.at(-1);
  const indep = ms.reduce((s, m, i) => s + (at(m.series, end) - base[i]), 0);
  const expect = Math.round((indep / ms.reduce((s, m) => s + m.maxAllocation, 0)) * 10000) / 100;
  assert.equal(series.at(-1).pct, expect, `${planSlug}: final pct mismatch`);
  for (let i = 1; i < series.length; i++) assert(series[i - 1].date < series[i].date, `${planSlug}: dates not strictly sorted at ${series[i].date}`);
  assert(series.length > 1, `${planSlug}: series too short`);
  plans[planSlug] = { algos: ms.map((m) => m.name), maxAllocation, window: { start: dates[0], end }, series };
  console.log(planSlug, dates[0], end, series.length, series.at(-1).pct, maxAllocation);
}

await writeFile(path.join(root, "src/data/stratzy-curves.json"), JSON.stringify({ source: SOURCE, capturedOn: CAPTURED_ON, plans }, null, 2) + "\n");
