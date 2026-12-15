import type { Metadata } from "next";

/** Full metadata for a signals page, so nothing falls through to the personal site's title, card or description.
 *  The share image is app/signals/opengraph-image.tsx, served at /signals/opengraph-image (a path stockyai.in rewrites to this app).
 *  Child pages do not inherit a file-based image once they set openGraph, so it is named here for all three. */
const IMAGE = { url: "/signals/opengraph-image", width: 1200, height: 630, alt: "Stocky Signals. Trade smarter. With signals from the best AI Agents." };

export function signalsMeta({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  return {
    alternates: { canonical: path },
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    openGraph: { type: "website", url: path, siteName: "Stocky Signals", title, description, locale: "en_IN", images: [IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [IMAGE] },
  };
}
