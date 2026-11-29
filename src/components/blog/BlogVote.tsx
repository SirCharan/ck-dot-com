"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "blog-votes";

type Vote = "up" | "down" | null;

function getStoredVote(slug: string): Vote {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as Record<string, Vote>;
    return parsed[slug] ?? null;
  } catch {
    return null;
  }
}

function setStoredVote(slug: string, vote: Vote) {
  if (typeof window === "undefined") return;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? (JSON.parse(stored) as Record<string, Vote>) : {};
    if (vote) parsed[slug] = vote;
    else delete parsed[slug];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore
  }
}

/** Two plain text buttons. The choice is kept in this browser only; shown once hydrated. */
export function BlogVote({ slug, className }: { slug: string; className?: string }) {
  const [vote, setVote] = useState<Vote>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setVote(getStoredVote(slug));
    setMounted(true);
  }, [slug]);

  const handleVote = useCallback(
    (newVote: "up" | "down") => {
      const next = vote === newVote ? null : newVote;
      setVote(next);
      setStoredVote(slug, next);
    },
    [slug, vote]
  );

  return (
    <div className={className ? `bl-vote ${className}` : "bl-vote"} role="group" aria-label="Rate this post" hidden={!mounted}>
      <span className="bl-act-label">Was this useful?</span>
      <button type="button" className="bl-act" aria-pressed={vote === "up"} onClick={() => handleVote("up")}>
        Yes
      </button>
      <button type="button" className="bl-act" aria-pressed={vote === "down"} onClick={() => handleVote("down")}>
        Not really
      </button>
    </div>
  );
}
