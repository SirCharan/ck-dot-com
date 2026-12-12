import type { PlanSlug, TermMonths } from "./config";

export interface Reservation {
  name: string;
  mobile: string;
  plan: PlanSlug | "all-four";
  term: TermMonths;
  consent: true;
}

export type ReservationRecord = Reservation & { createdAt: string };

export type ValidationResult =
  | { ok: true; value: Reservation }
  | { ok: false; errors: Partial<Record<keyof Reservation | "website", string>> };

const PLAN_SLUGS = ["option-buying", "option-selling", "stocks", "swing", "all-four"];
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;
const MOBILE_RE = /^(?:\+91|91|0)?([6-9]\d{9})$/;

/** Hand-written validation. The honeypot field is `website`; it must be empty. */
export function validateReservation(input: unknown): ValidationResult {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const errors: Extract<ValidationResult, { ok: false }>["errors"] = {};

  if (o.website !== undefined && o.website !== "") errors.website = "Not allowed.";

  const name = typeof o.name === "string" ? o.name.trim().replace(/\s+/g, " ") : "";
  if (name.length < 2 || name.length > 80 || !NAME_RE.test(name)) errors.name = "Enter your name (2 to 80 letters).";

  const digits = typeof o.mobile === "string" ? o.mobile.replace(/[\s-]/g, "") : "";
  const m = MOBILE_RE.exec(digits);
  if (!m) errors.mobile = "Enter a 10-digit Indian mobile number.";

  if (typeof o.plan !== "string" || !PLAN_SLUGS.includes(o.plan)) errors.plan = "Pick a plan.";
  if (o.term !== 1 && o.term !== 3 && o.term !== 12) errors.term = "Pick 1, 3 or 12 months.";
  if (o.consent !== true) errors.consent = "Please agree to be contacted.";

  if (Object.keys(errors).length || !m) return { ok: false, errors };
  return {
    ok: true,
    value: { name, mobile: `+91${m[1]}`, plan: o.plan as Reservation["plan"], term: o.term as TermMonths, consent: true },
  };
}

export interface ReservationStore {
  insert(record: ReservationRecord): Promise<void>;
}

/** In-memory stub for tests and local dev. */
export function createMemoryStore(): ReservationStore & { records: ReservationRecord[] } {
  const records: ReservationRecord[] = [];
  return {
    records,
    async insert(r) {
      records.push(r);
    },
  };
}

/** Returns null until a real store (database) is configured. */
export function getStore(): ReservationStore | null {
  return null;
}
