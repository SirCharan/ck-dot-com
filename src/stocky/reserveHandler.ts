import { SIGNUPS_OPEN } from "./config";
import { getStore, validateReservation, type ReservationStore } from "./reserve";

export const MAX_BODY_BYTES = 2048;
const LIMIT = 5;
const WINDOW_MS = 60_000;

// ponytail: per-instance, in-memory limiter; serverless instances do not share it. Upgrade path: a shared
// counter (Upstash/Vercel KV or a DB row keyed by IP) once a real store exists.
const hits = new Map<string, number[]>();

export function resetRateLimit() {
  hits.clear();
}

function limited(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

const json = (body: unknown, status: number) => Response.json(body, { status });

export interface Deps {
  open: boolean;
  store: ReservationStore | null;
  now: () => number;
}

const defaults = (): Deps => ({ open: SIGNUPS_OPEN, store: getStore(), now: Date.now });

/** Never logs or echoes name or mobile. */
export async function handleReserve(req: Request, deps: Deps = defaults()): Promise<Response> {
  if (!deps.open || !deps.store) return json({ error: "Reservations are not open yet." }, 503);

  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (limited(ip, deps.now())) return json({ error: "Too many requests. Try again in a minute." }, 429);

  const text = await req.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return json({ error: "Request too large." }, 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const result = validateReservation(body);
  if (!result.ok) {
    // Bots that fill the honeypot get a fake success and nothing is stored.
    if (result.errors.website) return json({ ok: true }, 201);
    return json({ error: "Please check the form.", fields: Object.keys(result.errors) }, 400);
  }
  await deps.store.insert({ ...result.value, createdAt: new Date(deps.now()).toISOString() });
  return json({ ok: true }, 201);
}
