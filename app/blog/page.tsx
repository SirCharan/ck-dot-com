import { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PressShell } from "@/press/components/PressShell";
import "@/paper/pages/blog/blog.css";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { SERIES, seriesOf, fmtDate } from "@/paper/pages/blog/series";

export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
  title: "Writings",
  description:
    "Essays on protected perps, DeFi, trading psychology, crypto markets, AI, and life philosophy. By Charandeep Kapoor, crypto and quant finance expert.",
  keywords: ["Charandeep Kapoor", "protected perps", "DeFi", "trading psychology", "crypto essays", "quant finance"],
  openGraph: {
    type: "website",
    url: "https://charandeepkapoor.com/blog",
    title: "Writings | Charandeep Kapoor",
    description: "Writings on crypto, quant trading, markets, and building systems.",
    siteName: "Charandeep Kapoor",
  },
  twitter: {
    card: "summary_large_image",
    site: "@yourasianquant",
    creator: "@yourasianquant",
    title: "Writings | Charandeep Kapoor",
    description: "Writings on crypto, quant trading, markets, and building systems.",
  },
};

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const series = SERIES.map((s) => ({
    ...s,
    first: getPostBySlug(s.slugs[0]),
    count: s.slugs.filter((x) => getPostBySlug(x)).length,
  })).filter((s) => s.first);

  return (
    <PressShell bare>
      <main>
        <div className="ph-wrap">
          <header className="bl-head">
            <h1 className="paper-display bl-h1">Writing</h1>
            <p className="bl-lede">
              Essays on perpetual futures, markets, and building products, newest first.{" "}
              <a href="/blog/feed.xml" className="bl-inline">
                Subscribe by RSS
              </a>
              .
            </p>
          </header>

          <section aria-labelledby="bl-all">
            <h2 id="bl-all" className="bl-vh">
              All posts
            </h2>
            <ul className="bl-rows bl-rows-index">
              {posts.map((p) => {
                const s = seriesOf(p.slug);
                return (
                  <li key={p.slug} className="bl-item">
                    <Link href={`/blog/${p.slug}`} className="bl-row bl-row-index" data-cursor="Read">
                      <span className="bl-title">{p.title}</span>
                      <time className="bl-date paper-mono" dateTime={p.date}>
                        {fmtDate(p.date)}
                      </time>
                      {p.excerpt || s ? (
                        <span className="bl-desc">
                          {p.excerpt}
                          {s ? <span className="bl-note paper-mono">{`${s.series.title}, part ${s.part}`}</span> : null}
                        </span>
                      ) : null}
                      <ArrowUpRight className="bl-arrow" size={22} strokeWidth={1.5} aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="bl-series-list" aria-labelledby="bl-series-h">
            <h2 id="bl-series-h" className="bl-h-small">
              Series
            </h2>
            <ul className="bl-plain">
              {series.map((s) => (
                <li key={s.id}>
                  <Link href={`/blog/${s.first!.slug}`} className="ph-link">
                    {s.title}
                  </Link>
                  <span className="bl-note paper-mono">{s.count} parts</span>
                </li>
              ))}
            </ul>
          </section>
          <div className="bl-end" />
        </div>
      </main>
    </PressShell>
  );
}
