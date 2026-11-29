import Link from "next/link";
import { getPostBySlug } from "@/lib/blog";

interface BlogRelatedReadingsProps {
  slugs: string[];
  title?: string;
}

/** A hairline numbered list of the other posts in a series. */
export function BlogRelatedReadings({ slugs, title = "Read in order" }: BlogRelatedReadingsProps) {
  const posts = slugs
    .map((s) => getPostBySlug(s))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  if (posts.length === 0) return null;

  return (
    <section className="bl-series" aria-labelledby="bl-series-h">
      <h2 id="bl-series-h" className="bl-h-small">
        {title}
      </h2>
      <ol className="bl-rows">
        {posts.map((post, i) => (
          <li key={post.slug} className="bl-item">
            <Link href={`/blog/${post.slug}`} className="bl-row">
              <span className="bl-num paper-mono">{String(i + 1).padStart(2, "0")}</span>
              <span className="bl-title">{post.title}</span>
              {post.excerpt ? <span className="bl-desc">{post.excerpt}</span> : null}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
