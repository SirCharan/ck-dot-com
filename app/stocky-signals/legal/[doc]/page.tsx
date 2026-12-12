import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LEGAL_PUBLISHED } from "@/stocky/config";
import { privacy, refunds, risk, terms, type LegalDoc } from "@/stocky/legal";

const DOCS: Record<string, LegalDoc> = { terms, privacy, refunds, risk };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(DOCS).map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const { doc } = await params;
  const d = DOCS[doc];
  if (!LEGAL_PUBLISHED || !d) return {};
  return { title: { absolute: `${d.title} | Stocky Signals` }, alternates: { canonical: `/stocky-signals/legal/${doc}` } };
}

/** Unpublished drafts: 404 until LEGAL_PUBLISHED is true; then each draft renders as a plain document. */
export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  const d = DOCS[doc];
  if (!LEGAL_PUBLISHED || !d) notFound();
  return (
    <article className="sx-wrap sx-legal">
      <h1 className="sx-h1">{d.title}</h1>
      {d.sections.map((s) => (
        <section key={s.heading}>
          <h2 className="sx-h3">{s.heading}</h2>
          {s.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
      ))}
    </article>
  );
}
