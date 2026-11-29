import { useSyncExternalStore } from "react";

/** Desktop with a precise pointer and motion allowed: Lenis, cursor, pinned scenes. */
export const DESKTOP_MOTION =
  "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
export const REDUCED = "(prefers-reduced-motion: reduce)";

function make(query: string) {
  const subscribe = (cb: () => void) => {
    const m = window.matchMedia(query);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
  };
  const get = () => window.matchMedia(query).matches;
  return () => useSyncExternalStore(subscribe, get, () => false);
}

export const useDesktopMotion = make(DESKTOP_MOTION);
export const useReducedMotionMedia = make(REDUCED);
