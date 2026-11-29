"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { REDUCED } from "./media";

/** Splits "+110%", "2.29", "$7.3M" into prefix, number, suffix. */
function parse(text: string) {
  const m = /^([^0-9-]*)(-?[0-9][0-9,]*\.?[0-9]*)(.*)$/.exec(text);
  if (!m) return null;
  const decimals = m[2].includes(".") ? m[2].split(".")[1].length : 0;
  return { pre: m[1], value: parseFloat(m[2].replace(/,/g, "")), dec: decimals, grouped: m[2].includes(","), post: m[3] };
}

/** Where a count-up starts, as a share of the final value. Never zero: a figure must not read as a false 0. */
const FLOOR = 0.4;

/**
 * Server HTML holds the final text and nothing resets it on mount. With JS and motion
 * allowed, the figure counts up once, starting from the moment it enters view. If it is
 * already on screen at load it simply stays at its final value. The final text is restored
 * on completion, on unmount and on interruption.
 */
export default function CountUp({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const parts = parse(text);
    if (!el || !parts || window.matchMedia(REDUCED).matches) return;
    const restore = () => {
      el.textContent = text;
      el.style.minWidth = "";
    };
    // Already in view at load: nothing to animate, the real value is what is on screen.
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return;

    let tween: gsap.core.Tween | null = null;
    const obj = { v: FLOOR };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        // Hold the final width so the shorter in-flight digits cannot shift the layout.
        el.style.minWidth = `${el.getBoundingClientRect().width}px`;
        tween = gsap.to(obj, {
          v: 1,
          duration: 1.4,
          ease: "power3.out",
          onUpdate: () => {
            el.textContent = `${parts.pre}${(parts.value * obj.v).toLocaleString("en-US", { useGrouping: parts.grouped, minimumFractionDigits: parts.dec, maximumFractionDigits: parts.dec })}${parts.post}`;
          },
          onComplete: restore,
          onInterrupt: restore,
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween?.kill();
      restore();
    };
  }, [text]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {text}
    </span>
  );
}
