import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;

/** One Lenis instance for the whole site shell, driven by the GSAP ticker so ScrollTrigger pins stay in step. */
export function startLenis() {
  if (lenis) return;
  const navH = parseFloat(getComputedStyle(document.documentElement).fontSize) * 4;
  // allowNestedScroll: tables, calendars, code blocks and data views keep native wheel scrolling.
  lenis = new Lenis({ lerp: 0.1, anchors: { offset: -navH }, allowNestedScroll: true });
  lenis.on("scroll", ScrollTrigger.update);
  tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  document.documentElement.classList.add("lenis");
}

export function stopLenis() {
  if (!lenis) return;
  if (tick) gsap.ticker.remove(tick);
  lenis.destroy();
  lenis = null;
  tick = null;
  document.documentElement.classList.remove("lenis");
  ScrollTrigger.refresh();
}

/** After a route change: re-measure pins, then reset to the top (link) or restore the saved position (back/forward). */
export function afterNavigation(restoreTo: number | null, hasHash: boolean) {
  lenis?.resize();
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    if (hasHash) return; // anchors are handled by Lenis' anchor support
    const y = restoreTo ?? 0; // null: a link click, so start at the top
    const go = () => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y));
    go();
    // pinned scenes add height after their first measure; apply once more when layout has settled
    if (y > 0) setTimeout(() => Math.abs(window.scrollY - y) > 2 && go(), 400);
  });
}
