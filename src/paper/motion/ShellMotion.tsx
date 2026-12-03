"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Cursor from "./Cursor";
import { DESKTOP_MOTION } from "./media";

/**
 * Mounted once in the root layout so Lenis and the cursor survive route changes between shell
 * pages. A page opts in by rendering the shared shell (it carries .ph-root); /claude-browse* stay off the
 * shell (no Lenis) but carry data-pc, which turns on just the cursor; /v/* runs nothing. The heavy
 * Lenis/GSAP code is loaded only when a shell page is on screen with a fine pointer.
 */
export default function ShellMotion() {
  const pathname = usePathname();
  const [cursorOn, setCursorOn] = useState(false);
  // popstate fires before the new route commits, so it is recorded once and consumed per navigation:
  // back/forward keeps the scroll position Next restores, a link click resets to the top.
  const popped = useRef(false);
  // ScrollTrigger switches the browser to manual scroll restoration, so shell pages remember
  // their own position: saved when a link is clicked or popstate fires, restored on back/forward.
  const positions = useRef(new Map<string, number>());
  const current = useRef("");
  useEffect(() => {
    const save = () => positions.current.set(current.current, window.scrollY);
    const onPop = () => {
      save();
      popped.current = true;
    };
    window.addEventListener("popstate", onPop);
    document.addEventListener("click", save, true);
    return () => {
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("click", save, true);
    };
  }, []);

  useEffect(() => {
    const wasPop = popped.current;
    popped.current = false;
    current.current = pathname;
    const restore = wasPop ? (positions.current.get(pathname) ?? 0) : null;
    const isShell = !!document.querySelector(".ph-root");
    // Standalone pages (claude-browse) opt into the cursor alone with data-pc; /v/* has neither marker.
    setCursorOn(isShell || !!document.querySelector("[data-pc]"));
    const mq = window.matchMedia(DESKTOP_MOTION);
    let cancelled = false;
    const sync = () => {
      import("./lenisEngine").then((m) => {
        if (cancelled) return;
        if (isShell && mq.matches) {
          m.startLenis();
          m.afterNavigation(restore, !!window.location.hash);
        } else {
          m.stopLenis();
        }
      });
    };
    if (isShell || document.documentElement.classList.contains("lenis")) sync();
    mq.addEventListener("change", sync);
    return () => {
      cancelled = true;
      mq.removeEventListener("change", sync);
    };
  }, [pathname]);

  return <Cursor active={cursorOn} />;
}
