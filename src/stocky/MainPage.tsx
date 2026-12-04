import Link from "next/link";
import { ATTRIBUTION, PLANS } from "./config";
import { getCurve, thin } from "./curves";
import { formatINR } from "./pricing";
import Calculator from "./components/Calculator";
import Compare from "./components/Compare";
import Faq from "./components/Faq";
import HowItWorks from "./components/HowItWorks";
import Performance from "./components/Performance";
import PlanRows from "./components/PlanRows";
import Pricing from "./components/Pricing";
import Reserve from "./components/Reserve";
import { RISK_LINE } from "./components/Shell";

export const FROM_PRICE = formatINR(Math.min(...PLANS.map((p) => p.priceMonthly)));

function Head({ id, title, children }: { id: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="sx-sec-head">
      <h2 id={id}>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

export default function MainPage() {
  const perf = PLANS.map((p) => {
    const c = getCurve(p.slug);
    return { slug: p.slug, name: p.name, start: c.window.start, series: thin(c.series), stats: c.stats };
  });

  return (
    <>
      <section id="plans" className="sx-hero" aria-labelledby="sx-h1">
        <div className="sx-wrap">
          <h1 id="sx-h1" className="sx-h1">
            Every trade from the four plans I run, on&nbsp;Telegram.
          </h1>
          <div className="sx-hero-grid">
            <div className="sx-hero-copy">
              <p className="sx-lede">
                Option buying, option selling, stocks and swing. <strong className="sx-n">From {FROM_PRICE} a month.</strong> You place each
                trade yourself, with any broker.
              </p>
              <Link href="#reserve" className="sx-btn sx-btn-lg">
                Reserve a plan
              </Link>
              <p className="sx-founding">
                <strong>Opening soon.</strong> Reserve a plan as a founding member; pay nothing until signals start.
              </p>
            </div>
            <div className="sx-hero-table">
              <h2 id="sx-plans-h" className="sx-vh">
                The four plans
              </h2>
              <PlanRows headingId="sx-plans-h" />
              <p className="sx-rows-foot">
                Return and drawdown in percent of each plan&apos;s capital base.{" "}
                <Link href="#sx-attr" className="sx-a">
                  What these figures are
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="performance" className="sx-sec" aria-labelledby="sx-perf-h">
        <div className="sx-wrap">
          <Head id="sx-perf-h" title="How each plan has done">
            Each plan&apos;s full published history, one point a day. Drag across the chart, or use the arrow keys, to read any day.
          </Head>
          <Performance plans={perf} captionId="sx-attr" />
          <p id="sx-attr" className="sx-attr">
            {ATTRIBUTION}
          </p>
        </div>
      </section>

      <section id="pricing" className="sx-sec" aria-labelledby="sx-pricing-h">
        <div className="sx-wrap">
          <Head id="sx-pricing-h" title="Pricing">
            One price per plan, or all four together. Pay for three months and save 20%, or a year and save 40%.
          </Head>
          <Pricing />
          <div className="sx-pricing-foot">
            <p className="sx-caution">{RISK_LINE}</p>
            <p>
              Founding members pay nothing until signals start. <Link href="#reserve" className="sx-a">Reserve a plan</Link>
            </p>
          </div>
        </div>
      </section>

      <section id="compare" className="sx-sec" aria-labelledby="sx-compare-h">
        <div className="sx-wrap">
          <Head id="sx-compare-h" title="The four plans side by side" />
          <Compare />
        </div>
      </section>

      <section id="calculator" className="sx-sec" aria-labelledby="sx-calc-h">
        <div className="sx-wrap">
          <Head id="sx-calc-h" title="Which plans fit your capital">
            Each plan has a minimum. Enter what you would trade with.
          </Head>
          <Calculator />
        </div>
      </section>

      <section id="how" className="sx-sec" aria-labelledby="sx-how-h">
        <div className="sx-wrap">
          <Head id="sx-how-h" title="How it works" />
          <HowItWorks />
        </div>
      </section>

      <section id="faq" className="sx-sec" aria-labelledby="sx-faq-h">
        <div className="sx-wrap sx-faq-wrap">
          <Head id="sx-faq-h" title="Questions" />
          <Faq />
        </div>
      </section>

      <section id="founder" className="sx-sec sx-founder" aria-labelledby="sx-founder-h">
        <div className="sx-wrap">
          <div className="sx-founder-in">
            <h2 id="sx-founder-h">Charandeep Kapoor</h2>
            <div>
              <p>
                I build trading systems and run all four of these plans on my own account. Stocky Signals sends you the same trades, so
                you can follow them without building anything.
              </p>
              <p>
                <Link href="/track-record" className="sx-a">
                  See my own track record
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="reserve" className="sx-sec" aria-labelledby="sx-reserve-h">
        <div className="sx-wrap">
          <Head id="sx-reserve-h" title="Reserve a plan">
            Pick a plan and a term to see what you would pay.
          </Head>
          <Reserve />
        </div>
      </section>
    </>
  );
}
