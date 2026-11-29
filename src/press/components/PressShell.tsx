import type { ReactNode } from "react";
import PaperNav from "@/paper/shell/PaperNav";
import PaperFooter from "@/paper/shell/PaperFooter";
import { pressSans, pressMono, pressDisplay } from "@/press/fonts";
import "@/press/tokens.css";
import "@/paper/paper.css";

/**
 * The shared site shell: paper nav, page, paper footer. Fonts are attached here so every
 * route that renders the shell has Instrument Serif/Sans and Plex Mono. The `ph-root`
 * class is the hook ShellMotion (root layout) uses to run Lenis and the cursor.
 */
export function PressShell({
  children,
  bare = false,
}: {
  children: ReactNode;
  bare?: boolean;
}) {
  return (
    <div className={`${pressSans.variable} ${pressMono.variable} ${pressDisplay.variable} press paper ph-root`}>
      <PaperNav />
      <div id="main" className="press-main">
        {bare ? children : <div className="press-page">{children}</div>}
      </div>
      <PaperFooter />
    </div>
  );
}

export function PressFrame({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: string;
  lede: string;
}) {
  return (
    <header className="press-frame">
      <p className="press-frame-k press-serif">{kicker}</p>
      <h1>{title}</h1>
      <p className="press-frame-lede press-serif">{lede}</p>
    </header>
  );
}
