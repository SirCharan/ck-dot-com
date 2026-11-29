"use client";

import { useEffect, useRef } from "react";
import { REDUCED } from "@/paper/motion/media";

// True activities of the real products, one line each.
const LINES = [
  "Drishti: reading the perps market",
  "Drishti: writing a trade signal",
  "OpenWispr: transcribing speech on-device",
  "Claude Browse: running a browser task, replying in 12 lines",
];

/** One-line scripted "agent at work" ticker. Server HTML holds the first line, complete. */
export default function AgentTicker() {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el || window.matchMedia(REDUCED).matches) return;
    let i = 0;
    let n = LINES[0].length;
    let typing = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const line = LINES[i];
      if (typing) {
        n += 1;
        el.textContent = line.slice(0, n);
        timer = setTimeout(tick, n >= line.length ? 2400 : 28 + Math.random() * 34);
        if (n >= line.length) typing = false;
      } else {
        n -= 2;
        if (n <= 0) {
          n = 0;
          i = (i + 1) % LINES.length;
          typing = true;
          el.textContent = "";
          timer = setTimeout(tick, 280);
          return;
        }
        el.textContent = line.slice(0, n);
        timer = setTimeout(tick, 14);
      }
    };
    timer = setTimeout(tick, 2600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <p className="ph-ticker paper-mono" aria-label="What my agents are doing">
      <span className="ph-ticker-prompt" aria-hidden="true">
        &gt;
      </span>
      <span ref={textRef} className="ph-ticker-text">
        {LINES[0]}
      </span>
      <span className="ph-caret" aria-hidden="true" />
    </p>
  );
}
