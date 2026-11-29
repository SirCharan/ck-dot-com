import { PressShell } from "@/press/components/PressShell";
import type { Resume, ResumeRole } from "@/data/resume";
import "./resume.css";

/** Strip scheme and www so a link reads as a plain host. */
function host(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
}

function External({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a className={className ?? "rs-a"} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function Role({ role }: { role: ResumeRole }) {
  return (
    <div className="rs-row">
      <div className="rs-when">{role.duration}</div>
      <div className="rs-what">
        <h3 className="rs-h3">
          {role.company}
          <span className="rs-role">{role.position}</span>
        </h3>
        {role.bullets?.length ? (
          <ul className="rs-list">
            {role.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        ) : null}
        {role.one ? <p className="rs-text">{role.one}</p> : null}
      </div>
    </div>
  );
}

export function ResumeDocument({
  resume,
  pdfHref,
  alt,
}: {
  resume: Resume;
  pdfHref?: string;
  alt?: { label: string; href: string };
}) {
  const { name, title, contact, profile, systems, experience, skills, academics, certifications } = resume;
  const labels = { systems: "Selected systems", experience: "Experience", ...resume.labels };
  const toc = [
    { id: "systems", label: labels.systems },
    { id: "experience", label: labels.experience },
    { id: "skills", label: "Skills" },
    { id: "education", label: "Education & honours" },
    { id: "certifications", label: "Certifications" },
  ];

  return (
    <PressShell bare>
      <div className="rs">
        <header className="ph-wrap rs-head">
          <h1 className="rs-name">{name}</h1>
          <p className="rs-title">{title}</p>
          <p className="rs-profile">{profile}</p>

          <div className="rs-actions rs-noprint">
            {pdfHref ? (
              <a className="paper-btn" href={pdfHref} download aria-label={`Download ${name}'s résumé as a PDF`}>
                Download PDF
              </a>
            ) : null}
            {alt ? (
              <a className="rs-a rs-alt" href={alt.href}>
                {alt.label}
              </a>
            ) : null}
          </div>

          <ul className="rs-contact" aria-label="Contact">
            {contact.phone ? <li>{contact.phone}</li> : null}
            {/* Literal address, not a label: an ATS can only parse what is in the text. */}
            <li>
              <a className="rs-a" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </li>
            <li>
              <External href={`https://${contact.site}`}>{contact.site}</External>
            </li>
            <li>
              <External href={contact.linkedin}>LinkedIn</External>
            </li>
            <li>
              <External href={contact.twitter}>X</External>
            </li>
            <li>
              <External href={contact.github}>GitHub</External>
            </li>
          </ul>
        </header>

        <main className="ph-wrap rs-layout">
          <nav className="rs-toc rs-noprint" aria-label="On this page">
            <ul>
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`}>{t.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Side column first in the DOM so the PDF text layer extracts linearly for ATS
              parsers (as before); on screen `.rs-main` is ordered above it. */}
          <div className="rs-body">
            <div className="rs-side">
              <section className="rs-sec" id="skills" aria-labelledby="h-skills">
                <h2 className="rs-h2" id="h-skills">Skills</h2>
                {skills.map((g) => (
                  <div key={g.group} className="rs-row">
                    <div className="rs-when rs-label">{g.group}</div>
                    <div className="rs-what">
                      <ul className="rs-items">
                        {g.items.map((i) => (
                          <li key={i}>{i}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </section>

              <section className="rs-sec" id="education" aria-labelledby="h-education">
                <h2 className="rs-h2" id="h-education">Education &amp; honours</h2>
                {academics.map((a) => (
                  <div key={a.title} className="rs-row rs-row--tail">
                    <div className="rs-when">{a.detail}</div>
                    <div className="rs-what rs-strong">{a.title}</div>
                  </div>
                ))}
              </section>

              <section className="rs-sec" id="certifications" aria-labelledby="h-certifications">
                <h2 className="rs-h2" id="h-certifications">Certifications</h2>
                {certifications.map((c) => (
                  <div key={c.title} className="rs-row rs-row--note">
                    <div className="rs-when" aria-hidden="true" />
                    <div className="rs-what">
                      <div className="rs-strong">{c.title}</div>
                      {c.detail ? <div className="rs-note">{c.detail}</div> : null}
                    </div>
                  </div>
                ))}
              </section>
            </div>

            <div className="rs-main">
              <section className="rs-sec" id="systems" aria-labelledby="h-systems">
                <h2 className="rs-h2" id="h-systems">{labels.systems}</h2>
                {systems.map((s) => {
                  const label = s.hrefLabel ?? (s.href ? host(s.href).split("/")[0] : "");
                  return (
                    <div key={s.name} className="rs-row">
                      <div className="rs-when">
                        {s.href ? (
                          <External href={s.href} className="rs-a rs-host">
                            {label}
                          </External>
                        ) : (
                          label
                        )}
                      </div>
                      <div className="rs-what">
                        <h3 className="rs-h3">{s.name}</h3>
                        <p className="rs-text">
                          {s.line}
                          {s.proof ? (
                            <>
                              {" "}
                              <External href={s.proof.href} className="rs-a rs-proof">
                                {s.proof.label}
                              </External>
                            </>
                          ) : null}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </section>

              <section className="rs-sec" id="experience" aria-labelledby="h-experience">
                <h2 className="rs-h2" id="h-experience">{labels.experience}</h2>
                {experience.map((role) => (
                  <Role key={`${role.company}-${role.duration}`} role={role} />
                ))}
              </section>
            </div>
          </div>
        </main>
      </div>
    </PressShell>
  );
}
