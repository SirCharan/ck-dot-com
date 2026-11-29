import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CaseStudy as CaseStudyData } from "@/data/site";
import { PressShell } from "@/press/components/PressShell";
import "./work.css";

/** No em-dashes in rendered copy (site rule): use a colon. */
const stripEm = (s: string) => s.replace(/\s*—\s*/g, ": ");

/** Paper case page: serif title, hairline meta row, two-column sections with a reading measure. */
export function CaseStudy({
  data,
  prev,
  next,
}: {
  data: CaseStudyData;
  prev?: CaseStudyData | null;
  next?: CaseStudyData | null;
}) {
  const shots = data.shots ?? [];
  const link = data.links[0];
  const host = link ? new URL(link.href).host : null;
  const near = [prev, next].filter(
    (c, i, a): c is CaseStudyData => Boolean(c) && c!.slug !== data.slug && a.findIndex((x) => x?.slug === c!.slug) === i,
  );

  return (
    <PressShell bare>
      <main>
        <article className="ph-wrap">
          <Link href="/work" className="wc-back ph-link">
            All work
          </Link>

          <header className="wc-head">
            <h1 className="paper-display wc-h1">{stripEm(data.title)}</h1>
            <p className="wc-lede">{stripEm(data.tagline)}</p>
            <dl className="wc-meta">
              <div>
                <dt>Role</dt>
                <dd>{stripEm(data.role)}</dd>
              </div>
              <div>
                <dt>When</dt>
                <dd className="paper-mono">{data.period}</dd>
              </div>
              <div>
                <dt>Kind</dt>
                <dd>{stripEm(data.kicker)}</dd>
              </div>
              {data.links.length > 0 && (
                <div>
                  <dt>Links</dt>
                  <dd className="wc-links">
                    {data.links.map((l) => (
                      <a key={l.href} className="ph-link" href={l.href} target="_blank" rel="noopener noreferrer">
                        {stripEm(l.label)}
                      </a>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </header>

          {data.metrics.length > 0 && (
            <ul className="wc-metrics" style={{ ["--n" as string]: data.metrics.length }} aria-label="Key numbers">
              {data.metrics.map((m) => (
                <li key={m.label} className="wc-metric">
                  <span className="wc-metric-v">{m.value}</span>
                  <span className="wc-metric-l">{stripEm(m.label)}</span>
                </li>
              ))}
            </ul>
          )}

          {data.sections.map((s) => (
            <section key={s.heading} className="wc-sec">
              <h2 className="wc-sec-h">{stripEm(s.heading)}</h2>
              <div className="wc-prose">
                {s.body.map((p, j) => (
                  <p key={j} dangerouslySetInnerHTML={{ __html: stripEm(p) }} />
                ))}
              </div>
            </section>
          ))}

          {shots.length > 0 ? (
            <section className="wc-shots" aria-label="Screenshots">
              <figure className="wc-fig">
                <div className="wc-fig-box">
                  <Image src={shots[0].src} alt={stripEm(shots[0].alt)} fill sizes="(min-width: 80rem) 76rem, 100vw" priority />
                </div>
                <figcaption>{stripEm(shots[0].alt)}</figcaption>
              </figure>
              {shots.length > 1 && (
                <div className={`wc-shots${shots.length > 2 ? " wc-shots-pair" : ""}`} style={{ padding: 0, border: 0 }}>
                  {shots.slice(1).map((s) => (
                    <figure key={s.src} className="wc-fig">
                      <div className="wc-fig-box">
                        <Image src={s.src} alt={stripEm(s.alt)} fill sizes="(min-width: 900px) 38rem, 100vw" />
                      </div>
                      <figcaption>{stripEm(s.alt)}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </section>
          ) : (
            data.shotsPending && (
              <section className="wc-sec">
                <h2 className="wc-sec-h">Live system</h2>
                <p className="wc-pending">
                  Screenshots are coming.{" "}
                  {link ? (
                    <a className="wc-a" href={link.href} target="_blank" rel="noopener noreferrer">
                      See it running on {host}
                    </a>
                  ) : null}
                </p>
              </section>
            )
          )}

          <section className="wc-sec">
            <h2 className="wc-sec-h">Built with</h2>
            <ul className="wc-stack paper-mono">
              {data.stack.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>

          {near.length > 0 && (
            <section className="wc-sec wc-end" aria-labelledby="wc-more">
              <h2 id="wc-more" className="wc-sec-h">
                More work
              </h2>
              <ul className="wc-more">
                {near.map((n) => (
                  <li key={n.slug} className="wk-li">
                    <Link href={`/work/${n.slug}`} className="wk-row">
                      <span className="wk-name">{stripEm(n.title)}</span>
                      <span className="wk-desc">{stripEm(n.kicker)}</span>
                      <span className="wk-year paper-mono">{n.period.match(/\d{4}/)?.[0] ?? ""}</span>
                      <ArrowUpRight className="wk-arrow" size={22} strokeWidth={1.5} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </main>
    </PressShell>
  );
}
