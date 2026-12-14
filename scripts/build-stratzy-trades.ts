// Builds src/data/stratzy-trades/<plan>.json from Stratzy's public pastAdvices.
// Usage: npm run build:trades -- [--from <dir of raw <slug>.json captures>]   (default: fetch the public endpoint)
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ALGOS, PLANS } from "./stratzy-lineup.mjs";
import { toTrade, type RawAdvice } from "../src/stocky/tradeRows";
import type { Trade } from "../src/stocky/trades";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fromIdx = process.argv.indexOf("--from");
const fromDir = fromIdx > -1 ? process.argv[fromIdx + 1] : null;
if (fromIdx > -1 && !fromDir) throw new Error("--from needs a directory");

async function load(a: { slug: string; algoId: string }): Promise<RawAdvice[]> {
  if (fromDir) return JSON.parse(await readFile(path.join(fromDir, `${a.slug}.json`), "utf8")).pastAdvices;
  const res = await fetch(`https://stratzy.in/api/web/pastAdvices?advisorId=${a.algoId}&filter=All&chunk_size=2000&offset=0`, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`${a.slug}: HTTP ${res.status}`);
  const body = await res.json();
  if (!body?.success || !Array.isArray(body.pastAdvices)) throw new Error(`${a.slug}: no pastAdvices`);
  await new Promise((r) => setTimeout(r, 2000));
  return body.pastAdvices;
}

const capturedAt = new Date().toISOString().slice(0, 10);
await mkdir(path.join(root, "src/data/stratzy-trades"), { recursive: true });
for (const [plan, members] of Object.entries(PLANS) as [string, string[]][]) {
  const rows: Trade[] = [];
  for (const slug of members) {
    const a = ALGOS.find((x: { slug: string }) => x.slug === slug)!;
    for (const adv of await load(a)) {
      const t = toTrade(adv);
      if (t) rows.push(t);
    }
  }
  rows.sort((x, y) => y.date.localeCompare(x.date));
  // Provider-simulated (backtestTrade) rows are counted but never written: the log shows placed trades only.
  const trades = rows.filter((t) => !t.backtest);
  const backtestExcluded = rows.length - trades.length;
  const json = JSON.stringify({ capturedAt, backtestExcluded, trades }) + "\n";
  await writeFile(path.join(root, `src/data/stratzy-trades/${plan}.json`), json);
  console.log(plan, `kept ${trades.length}`, `backtest excluded ${backtestExcluded}`, `${trades.at(-1)?.date}..${trades[0]?.date}`, `${json.length}B gz ${gzipSync(json).length}B`);
}
