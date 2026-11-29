const SITE_URL = "https://charandeepkapoor.com";

/** Plain text share links. */
export function BlogShare({ slug, title }: { slug: string; title: string }) {
  const url = `${SITE_URL}/blog/${slug}`;
  const linkedIn = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const tweet = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
  return (
    <div className="bl-share" role="group" aria-label="Share this post">
      <span className="bl-act-label">Share</span>
      <a href={linkedIn} target="_blank" rel="noopener noreferrer" className="bl-act">
        LinkedIn
      </a>
      <a href={tweet} target="_blank" rel="noopener noreferrer" className="bl-act">
        X
      </a>
    </div>
  );
}
