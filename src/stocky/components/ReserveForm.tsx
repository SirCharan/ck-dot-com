"use client";

import { useState } from "react";
import type { TermMonths } from "../config";
import { validateReservation, type Reservation } from "../reserve";

type Field = "name" | "mobile" | "consent";
type Errors = Partial<Record<Field | "form", string>>;

/**
 * Name, mobile and consent; plan and term come from the chooser above it. Validates in the
 * browser with the same rules as the API, then shows the API's field errors inline.
 * Rendered only while SIGNUPS_OPEN is true.
 */
export default function ReserveForm({
  plan,
  term,
  endpoint = "/api/stocky-signals/reserve",
}: {
  plan: Reservation["plan"];
  term: TermMonths;
  endpoint?: string;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className="sx-form-done" role="status">
        You are on the founding list. I will message you on this number before signals start. You pay nothing until then.
      </p>
    );
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {
      name: String(f.get("name") ?? ""),
      mobile: String(f.get("mobile") ?? ""),
      plan,
      term,
      consent: f.get("consent") === "on",
      website: String(f.get("website") ?? ""),
    };
    const local = validateReservation(body);
    if (!local.ok && !local.errors.website) {
      setErrors(pick(local.errors));
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: string[] };
      if (res.ok) {
        setDone(true);
        return;
      }
      if (res.status === 400 && data.fields?.length) {
        const msgs = local.ok ? {} : local.errors;
        const next: Errors = {};
        for (const k of data.fields) if (k === "name" || k === "mobile" || k === "consent") next[k] = (msgs as Errors)[k] ?? "Check this field.";
        setErrors(Object.keys(next).length ? next : { form: data.error ?? "Please check the form." });
      } else {
        setErrors({ form: data.error ?? "Something went wrong. Try again in a minute." });
      }
    } catch {
      setErrors({ form: "Could not reach the server. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="sx-form" onSubmit={onSubmit} noValidate>
      <div className="sx-field">
        <label htmlFor="sx-name">Name</label>
        <input id="sx-name" name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "sx-name-err" : undefined} />
        {errors.name && (
          <p id="sx-name-err" className="sx-err">
            {errors.name}
          </p>
        )}
      </div>
      <div className="sx-field">
        <label htmlFor="sx-mobile">Mobile number</label>
        <input
          id="sx-mobile"
          name="mobile"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="98765 43210"
          aria-invalid={!!errors.mobile}
          aria-describedby={errors.mobile ? "sx-mobile-err" : undefined}
        />
        {errors.mobile && (
          <p id="sx-mobile-err" className="sx-err">
            {errors.mobile}
          </p>
        )}
      </div>
      <div className="sx-hp" aria-hidden="true">
        <label htmlFor="sx-website">Website</label>
        <input id="sx-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="sx-check">
        <input id="sx-consent" name="consent" type="checkbox" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "sx-consent-err" : undefined} />
        <label htmlFor="sx-consent">Contact me on this number about my reservation.</label>
        {errors.consent && (
          <p id="sx-consent-err" className="sx-err">
            {errors.consent}
          </p>
        )}
      </div>
      {errors.form && (
        <p className="sx-err sx-err-form" role="alert">
          {errors.form}
        </p>
      )}
      <button type="submit" className="sx-btn" disabled={busy}>
        {busy ? "Reserving…" : "Reserve my plan"}
      </button>
    </form>
  );
}

function pick(e: Partial<Record<string, string>>): Errors {
  return { name: e.name, mobile: e.mobile, consent: e.consent };
}
