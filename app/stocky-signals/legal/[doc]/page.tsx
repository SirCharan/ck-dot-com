import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RA } from "@/stocky/config";
import { privacy, refunds, risk, terms, type LegalBuilder } from "@/stocky/legal";

const DOCS: Record<string, LegalBuilder> = { terms, privacy, refunds, risk };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(DOCS).map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const { doc } = await params;
  const build = DOCS[doc];
  if (!RA || !build) return {};
  return { title: { absolute: `${build(RA).title} | Stocky Signals` }, alternates: { canonical: `/stocky-signals/legal/${doc}` } };
}

/** 404 until RA is set (the pages name the registered analyst); then each renders as a plain document. */
export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  const build = DOCS[doc];
  if (!RA || !build) notFound();
  const d = build(RA);
  return (
    <div className="sx tr-root sg-sx sg-sec sg-last">
      <article className="sx-legal">
        <h1 className="sg-h2 sg-page-h">{d.title}</h1>
        <p className="sx-figcap">Last updated {d.updated}</p>
        {d.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="sx-h3">{s.heading}</h2>
            {s.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
      </article>
    </div>
  );
}
