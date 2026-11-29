import { PressShell } from "@/press/components/PressShell";
import { EXPERIENCE } from "@/data/site";
import { buildGroups } from "@/paper/pages/work/data";
import ToolRows from "./ToolRows";
import "./delta.css";

const roles = EXPERIENCE.filter((e) => e.company === "Delta Exchange");

export default function DeltaPage() {
  const tools = buildGroups().flatMap((g) => g.entries).filter((e) => e.tags.includes("Delta"));
  return (
    <PressShell bare>
      <main>
        <div className="ph-wrap">
          <header className="dl-head">
            <h1 className="paper-display dl-h1">Building at Delta Exchange</h1>
            <p className="dl-lede">
              I&rsquo;m an AI Product Manager at Delta Exchange, India&rsquo;s largest crypto derivatives exchange. I work on perpetual futures, options, and the AI features that run across the trading and research stack.
            </p>
          </header>

          <section className="dl-group" aria-labelledby="dl-roles">
            <div className="dl-rule" aria-hidden="true" />
            <header className="dl-group-head">
              <h2 id="dl-roles" className="dl-h2">Roles</h2>
            </header>
            <ul className="dl-roles">
              {roles.map((r) => (
                <li key={r.duration} className="dl-role">
                  <div className="dl-role-head">
                    <h3 className="dl-role-name">{r.position}</h3>
                    <p className="dl-role-when paper-mono">{r.duration}</p>
                  </div>
                  <p className="dl-role-one">{r.one}</p>
                  {r.bullets ? (
                    <ul className="dl-bullets">
                      {r.bullets.map((b, i) => (
                        <li key={i} dangerouslySetInnerHTML={{ __html: b.html }} />
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>

          <section className="dl-group" aria-labelledby="dl-ships">
            <div className="dl-rule" aria-hidden="true" />
            <header className="dl-group-head">
              <h2 id="dl-ships" className="dl-h2">Shipped at Delta</h2>
              <p className="dl-sub">AI and trading tools built on the Delta stack.</p>
            </header>
            <ToolRows rows={tools} empty="Nothing shipped here yet." />
          </section>

          <p className="dl-more">
            More on how exchanges and perpetuals actually work in my <a className="ph-link" href="/blog">writing</a>.
          </p>
        </div>
      </main>
    </PressShell>
  );
}
