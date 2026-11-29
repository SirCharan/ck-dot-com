"use client";

/**
 * Renders markdown in the paper reading style (classes bl-*, css in src/paper/pages/blog/blog.css).
 * Supports: headings, blockquotes, code blocks (with copy), lists, links, math (KaTeX).
 */

import React, { useCallback, lazy, Suspense, ReactNode } from "react";
import { slugify } from "@/lib/slugify";

function extractText(node: ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (!node) return "";
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (typeof node === "object" && "props" in node) return extractText(node.props.children);
  return "";
}
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import rehypeRaw from "rehype-raw";
import "katex/dist/katex.min.css";

// Lazy-load the heavy syntax highlighter (~280KB) — only loaded when a code block exists
const SyntaxHighlighter = lazy(() =>
  import("react-syntax-highlighter").then((mod) => ({ default: mod.Prism }))
);
const prismStylePromise = import("react-syntax-highlighter/dist/cjs/styles/prism").then(
  (mod) => mod.prism
);

function CodeBlock({ language, code, onCopy }: { language: string; code: string; onCopy: (s: string) => void }) {
  const [style, setStyle] = React.useState<Record<string, React.CSSProperties> | null>(null);

  React.useEffect(() => {
    prismStylePromise.then(setStyle);
  }, []);

  return (
    <div className="bl-code">
      <div className="bl-code-head">
        <span className="bl-code-lang paper-mono">{language}</span>
        <button type="button" onClick={() => onCopy(code)} className="bl-act">
          Copy
        </button>
      </div>
      <div className="bl-scroll" data-lenis-prevent tabIndex={0} role="region" aria-label={`${language} code`}>
        <Suspense fallback={<pre className="bl-pre"><code>{code}</code></pre>}>
          {style ? (
            <SyntaxHighlighter
              style={style}
              language={language}
              PreTag="div"
              customStyle={{ margin: 0, padding: 0, background: "none" }}
              codeTagProps={{ className: "bl-syntax" }}
            >
              {code}
            </SyntaxHighlighter>
          ) : (
            <pre className="bl-pre"><code>{code}</code></pre>
          )}
        </Suspense>
      </div>
    </div>
  );
}

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  const handleCopy = useCallback((code: string) => {
    navigator.clipboard.writeText(code);
  }, []);

  return (
    <article
      className={`bl-prose ${className}`}
      data-blog-content
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeRaw, rehypeKatex]}
        components={{
          h1: ({ children }) => (
            <h1 className="bl-h1">{children}</h1>
          ),
          h2: ({ children }) => {
            const id = slugify(extractText(children));
            return <h2 id={id} className="bl-h2">{children}</h2>;
          },
          h3: ({ children }) => {
            const id = slugify(extractText(children));
            return <h3 id={id} className="bl-h3">{children}</h3>;
          },
          p: ({ node, children }) => {
            // A paragraph holding only an image becomes a figure, so no <figure> sits inside a <p>.
            const kids = node?.children ?? [];
            if (kids.length === 1 && kids[0].type === "element" && kids[0].tagName === "img") {
              return <>{children}</>;
            }
            return <p className="bl-p">{children}</p>;
          },
          img: ({ src, alt }) => (
            <figure className="bl-fig">
              <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" decoding="async" />
              {alt ? <figcaption>{alt}</figcaption> : null}
            </figure>
          ),
          table: ({ children }) => (
            <div className="bl-scroll bl-table" data-lenis-prevent tabIndex={0} role="region" aria-label="Table, scrolls sideways">
              <table>{children}</table>
            </div>
          ),
          span: ({ node, className, children, ...props }) => {
            void node;
            if (typeof className === "string" && className.includes("katex-display")) {
              return (
                <span className={className} data-lenis-prevent tabIndex={0} {...props}>
                  {children}
                </span>
              );
            }
            return (
              <span className={className} {...props}>
                {children}
              </span>
            );
          },
          ul: ({ children }) => (
            <ul className="bl-ul">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="bl-ol">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="bl-li">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="bl-blockquote">{children}</blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
              className="bl-link"
            >
              {children}
            </a>
          ),
          code: ({ className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || "");
            const codeString = String(children).replace(/\n$/, "");

            if (match) {
              return (
                <CodeBlock
                  language={match[1]}
                  code={codeString}
                  onCopy={handleCopy}
                />
              );
            }

            return (
              <code className="bl-inline-code" {...props}>
                {children}
              </code>
            );
          },
          pre: ({ children }) => <>{children}</>,
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
