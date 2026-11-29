"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { REDUCED } from "./media";

/** Splits "+110%", "2.29", "$7.3M" into prefix, number, suffix. */
function parse(text: string) {
  const m = /^([^0-9-]*)(-?[0-9][0-9,]*\.?[0-9]*)(.*)$/.exec(text);
  if (!m) return null;
  const decimals = m[2].includes(".") ? m[2].split(".")[1].length : 0;
  return { pre: m[1], value: parseFloat(m[2].replace(/,/g, "")), dec: decimals, post: m[3] };
}

/**
 * Server HTML holds the final text. With JS and motion allowed it counts up once when
 * first scrolled into view. Without them the final value is simply there.
 */
export default function CountUp({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const parts = parse(text);
    if (!el || !parts || window.matchMedia(REDUCED).matches) return;
    const set = (v: number) => {
      el.textContent = `${parts.pre}${v.toFixed(parts.dec)}${parts.post}`;
    };
    let tween: gsap.core.Tween | null = null;
    const obj = { v: 0 };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        tween = gsap.to(obj, {
          v: parts.value,
          duration: 1.4,
          ease: "power3.out",
          onUpdate: () => set(obj.v),
          onComplete: () => {
            el.textContent = text;
          },
        });
      },
      { threshold: 0.6 },
    );
    set(0);
    io.observe(el);
    return () => {
      io.disconnect();
      tween?.kill();
      el.textContent = text;
    };
  }, [text]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
