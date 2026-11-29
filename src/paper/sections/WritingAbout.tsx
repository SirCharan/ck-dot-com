import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getAllPosts } from "@/lib/blog";

const fmt = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

export function Writing() {
  const posts = getAllPosts().slice(0, 3);
  if (!posts.length) return null;
  return (
    <section className="ph-section ph-writing" aria-labelledby="writing-h">
      <div className="ph-wrap">
        <h2 id="writing-h" className="paper-h2">
          Recent writing
        </h2>
        <ul className="ph-posts">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="ph-post">
                <span className="ph-post-title">{p.title}</span>
                <time className="ph-post-date paper-mono" dateTime={p.date}>
                  {fmt(p.date)}
                </time>
                <ArrowUpRight className="ph-post-arrow" size={22} strokeWidth={1.5} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        <p className="ph-index-all">
          <Link href="/blog" className="ph-link">
            All writing
          </Link>
        </p>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section className="ph-section ph-about" aria-labelledby="about-h">
      <div className="ph-wrap">
        <h2 id="about-h" className="paper-h2">
          About
        </h2>
        <p className="ph-about-p">
          I am an AI Product Manager at Delta Exchange, where I shipped the official Delta Exchange
          MCP server. I have founded two companies, Stocky and Timelock Trade, and I still build
          products that run on real money. If any of this looks like how you work, say hello below.
        </p>
      </div>
    </section>
  );
}
