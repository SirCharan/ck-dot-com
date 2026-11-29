import { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PressShell } from "@/press/components/PressShell";
import "@/paper/pages/blog/blog.css";
import { fmtDate, seriesOf } from "@/paper/pages/blog/series";
import { notFound } from "next/navigation";
import { getPostBySlug, getAllSlugs, getAdjacentPosts, getAllPosts } from "@/lib/blog";
import { MarkdownRenderer } from "@/components/blog/MarkdownRenderer";
import { BlogVote } from "@/components/blog/BlogVote";
import { BlogShare } from "@/components/blog/BlogShare";
import { BlogRelatedReadings } from "@/components/blog/BlogRelatedReadings";
import { BlogStructuredData } from "@/components/blog/BlogStructuredData";
import { BlogTableOfContents } from "@/components/blog/BlogTableOfContents";
import { HypeTradePayoff } from "@/components/blog/HypeTradePayoff";
import { HypeRatioSpread } from "@/components/blog/HypeRatioSpread";
import { BlogFAQSchema } from "@/components/blog/BlogFAQSchema";
import { Remark42Comments } from "@/components/blog/Remark42Comments";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllSlugs();
  return slugs.map((file) => ({
    slug: file.replace(/\.md$/, ""),
  }));
}

const SITE_URL = "https://charandeepkapoor.com";

const SERIES: string[][] = [
  ["perps-payoff", "exchange-payoffs", "lps-downside", "web2-perps", "clubs-perps", "why-perps", "perps-next", "perps-pm-design", "extract-money"],
  ["vc-motivations", "the-future", "my-ideal-company", "how-to-pitch"],
  ["stocky-story", "stocky-ai", "stocky-third-stint", "stocky-insights"],
];

function getSeriesAdjacent(slug: string) {
  for (const series of SERIES) {
    const idx = series.indexOf(slug);
    if (idx >= 0) return {
      prev: idx > 0 ? getPostBySlug(series[idx - 1]) : null,
      next: idx < series.length - 1
        ? getPostBySlug(series[idx + 1])
        : series.length > 2 ? getPostBySlug(series[1]) : null,
    };
  }
  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  const title = `${post.title} | Charandeep Kapoor`;
  const description = post.excerpt || post.title;
  const url = `${SITE_URL}/blog/${slug}`;
  return {
    title,
    description,
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: "Charandeep Kapoor",
      publishedTime: post.date || undefined,
      authors: ["Charandeep Kapoor"],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      site: "@yourasianquant",
      creator: "@yourasianquant",
      title,
      description,
    },
    alternates: {
      canonical: url,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();
  const inSeries = seriesOf(slug);
  const { prev, next } = getSeriesAdjacent(slug) ?? getAdjacentPosts(slug);
  const more = getAllPosts()
    .filter((p) => p.slug !== slug)
    .slice(0, 3);

  return (
    <PressShell bare>
      <main>
        <div className="ph-wrap">
          <BlogStructuredData post={post} slug={slug} />
          <article className="bl-post">
            <Link href="/blog" className="bl-back">
              All writing
            </Link>
            <header className="bl-post-head">
              <h1 className="paper-display bl-post-h1">{post.title}</h1>
              <p className="bl-meta paper-mono">
                <time dateTime={post.date}>{fmtDate(post.date)}</time>
                <span aria-hidden="true"> / </span>
                <span>{post.readingTime} min read</span>
                {inSeries ? (
                  <>
                    <span aria-hidden="true"> / </span>
                    <span>{`${inSeries.series.title}, part ${inSeries.part}`}</span>
                  </>
                ) : null}
              </p>
            </header>

            <div className="bl-body">
              <BlogTableOfContents content={post.content} />

              {slug === "hype-trade" ? (() => {
                const parts = post.content.split(/<!--\s*CHART_[12]\s*-->/);
                return (
                  <>
                    <MarkdownRenderer content={parts[0] || ""} />
                    <HypeTradePayoff />
                    <MarkdownRenderer content={parts[1] || ""} />
                    <HypeRatioSpread />
                    <MarkdownRenderer content={parts[2] || ""} />
                  </>
                );
              })() : (
                <MarkdownRenderer content={post.content} />
              )}

              {slug === "perps-payoff" && (
                <BlogRelatedReadings
                  slugs={[
                    "exchange-payoffs",
                    "lps-downside",
                    "web2-perps",
                    "clubs-perps",
                    "why-perps",
                    "perps-next",
                    "perps-pm-design",
                    "extract-money",
                  ]}
                  title="Read in order"
                />
              )}

              {post.tags && post.tags.length > 0 && (
                <p className="bl-tags paper-mono">{post.tags.join(", ")}</p>
              )}

              <div className="bl-actions">
                <BlogVote slug={slug} />
                <BlogShare slug={slug} title={post.title} />
              </div>

              {(prev || next) && (
                <nav className="bl-pn" aria-label={inSeries ? `${inSeries.series.title} series` : "More posts"}>
                  {prev ? (
                    <Link href={`/blog/${prev.slug}`} className="bl-pn-link">
                      <span className="bl-pn-k">{inSeries ? "Previous in series" : "Newer"}</span>
                      <span className="bl-pn-t">{prev.title}</span>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {next ? (
                    <Link href={`/blog/${next.slug}`} className="bl-pn-link bl-pn-next">
                      <span className="bl-pn-k">{inSeries ? "Next in series" : "Older"}</span>
                      <span className="bl-pn-t">{next.title}</span>
                    </Link>
                  ) : (
                    <span />
                  )}
                </nav>
              )}

              {post.faqs && post.faqs.length > 0 && (
                <>
                  <BlogFAQSchema faqs={post.faqs} />
                  <section className="bl-faq" aria-labelledby="bl-faq-h">
                    <h2 id="bl-faq-h" className="bl-h-small">
                      Frequently asked questions
                    </h2>
                    <p className="bl-note paper-mono">AI-generated</p>
                    {post.faqs.map((faq, i) => (
                      <details key={i} className="bl-faq-item">
                        <summary>{faq.question}</summary>
                        <p>{faq.answer}</p>
                      </details>
                    ))}
                  </section>
                </>
              )}

              <Remark42Comments />
            </div>
          </article>

          <section className="bl-more" aria-labelledby="bl-more-h">
            <h2 id="bl-more-h" className="bl-h-small">
              More writing
            </h2>
            <ul className="bl-rows bl-rows-index">
              {more.map((p) => (
                <li key={p.slug} className="bl-item">
                  <Link href={`/blog/${p.slug}`} className="bl-row bl-row-index">
                    <span className="bl-title">{p.title}</span>
                    <time className="bl-date paper-mono" dateTime={p.date}>
                      {fmtDate(p.date)}
                    </time>
                    <ArrowUpRight className="bl-arrow" size={22} strokeWidth={1.5} aria-hidden />
                  </Link>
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
