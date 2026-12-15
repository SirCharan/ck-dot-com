"use client";

import { useState } from "react";
import { formatINR } from "@/stocky/pricing";
import { OFFER, TIERS, TOPMATE_LIVE, YEARLY_ENABLED, YEARLY_PCT, offer, tierCta, yearlyPrice } from "./pricing";

type Billing = "monthly" | "yearly";

export default function PricingTiers({ live = TOPMATE_LIVE, yearlyEnabled = YEARLY_ENABLED }: { live?: boolean; yearlyEnabled?: boolean }) {
  const [billing, setBilling] = useState<Billing>("monthly");
  const yearly = yearlyEnabled && billing === "yearly";

  return (
    <>
      {yearlyEnabled && (
      <div className="sg-bill" role="group" aria-label="Billing period">
        {(["monthly", "yearly"] as const).map((b) => (
          <button key={b} type="button" className="sg-bill-btn" aria-pressed={billing === b} onClick={() => setBilling(b)}>
            {b === "monthly" ? "Monthly" : <>Yearly <span className="sg-bill-off">save {YEARLY_PCT}%</span></>}
          </button>
        ))}
      </div>
      )}

      <ul className="sg-tiers">
        {TIERS.map((t) => {
          const y = yearlyPrice(t.listPrice);
          const o = offer(t);
          const featured = !!t.includes;
          return (
            <li key={t.slug} className={featured ? "sg-tier sg-tier-full" : "sg-tier"} data-tier={t.slug}>
              <h2 className="sg-tier-name">{t.name}</h2>
              {/* only Copy my portfolio has a line; the others keep an empty slot so prices line up across the row */}
              {t.desc ? <p className="sg-tier-desc">{t.desc}</p> : <p className="sg-tier-desc" aria-hidden="true" />}

              {yearlyEnabled ? (
                <>
                  <div className="sg-tier-price">
                    <span className="sg-tier-num">{formatINR(yearly ? y.perMonth : t.listPrice)}</span>
                    <span className="sg-tier-per">a month</span>
                  </div>
                  <p className="sg-tier-billed">{yearly ? `Billed ${formatINR(y.total)} once a year` : "Billed every month"}</p>
                  <p className="sg-tier-saved">{yearly ? `You save ${formatINR(y.saved)} a year` : `Pay yearly and save ${formatINR(y.saved)}`}</p>
                </>
              ) : (
                <>
                  {o.launch && (
                    <p className="sg-tier-was">
                      <span className="sg-vh">List price </span>
                      <s>{formatINR(o.list)}</s>
                    </p>
                  )}
                  <div className="sg-tier-price">
                    <span className="sg-tier-num">{formatINR(o.now)}</span>
                    <span className="sg-tier-per">a month</span>
                  </div>
                  <p className="sg-tier-billed">Billed every month</p>
                  {o.launch ? (
                    <div className="sg-tier-deal">
                      <span className="sg-pill">{OFFER.name} launch offer · 50% off</span>
                      <p className="sg-tier-use">Already applied. No code needed.</p>
                    </div>
                  ) : (
                    <div className="sg-tier-deal" aria-hidden="true" />
                  )}
                </>
              )}

              {t.includes && (
                <ul className="sg-tier-inc" aria-label={`${t.name} includes`}>
                  {t.includes.map((i) => (
                    <li key={i.name}>
                      <span className="sg-tier-inc-name">{i.name}</span>
                      <span className="sg-tier-inc-note">{i.note}</span>
                    </li>
                  ))}
                </ul>
              )}

              {(() => {
                const cta = tierCta(t, yearly, live);
                const cls = featured ? "sg-btn sg-tier-cta" : "sg-btn sg-tier-cta sg-btn-ghost";
                if (cta.kind === "disabled") {
                  return (
                    <>
                      <button type="button" className={cls} disabled aria-disabled="true" title={cta.title}>
                        {cta.label}
                      </button>
                      <p className="sg-tier-note">{cta.note}</p>
                    </>
                  );
                }
                return (
                  <>
                    <a href={cta.href} className={cls} {...(cta.external ? { target: "_blank", rel: "noopener" } : {})}>
                      {cta.label}
                    </a>
                    {cta.note && <p className="sg-tier-note">{cta.note}</p>}
                  </>
                );
              })()}
            </li>
          );
        })}
      </ul>
    </>
  );
}
