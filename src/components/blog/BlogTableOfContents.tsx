"use client";

import { useMemo } from "react";
import { slugify } from "@/lib/slugify";

interface TocItem {
  level: number;
  text: string;
  id: string;
}

interface BlogTableOfContentsProps {
  content: string;
}

export function BlogTableOfContents({ content }: BlogTableOfContentsProps) {
  const headings = useMemo(() => {
    const items: TocItem[] = [];
    const lines = content.split("\n");
    let inCodeBlock = false;

    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        inCodeBlock = !inCodeBlock;
        continue;
      }
      if (inCodeBlock) continue;

      const match = line.match(/^(#{2,3})\s+(.+)/);
      if (match) {
        // Strip markdown link syntax: [text](url) → text
        const raw = match[2].replace(/[*_`]/g, "");
        const text = raw.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
        items.push({
          level: match[1].length,
          text,
          id: slugify(text),
        });
      }
    }
    return items;
  }, [content]);

  if (headings.length < 2) return null;

  return (
    <nav className="bl-toc" aria-label="On this page">
      <p className="bl-toc-title">On this page</p>
      <ul className="bl-toc-list">
        {headings.map((h) => (
          <li
            key={h.id}
            className={h.level === 3 ? "bl-toc-item bl-toc-nested" : "bl-toc-item"}
          >
            <a href={`#${h.id}`} className="bl-toc-link">
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
