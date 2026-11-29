import type { ReactNode } from "react";
import { Fraunces, Inter, IBM_Plex_Mono } from "next/font/google";
import "./claude-browse.css";

const serif = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-cb-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-cb-sans", display: "swap" });
const mono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-cb-mono", display: "swap" });

export default function ClaudeBrowseLayout({ children }: { children: ReactNode }) {
  return (
    // Standalone dark product page: no site nav/footer, no ph-root, so ShellMotion (Lenis + cursor) stays off.
    <div className={`cb ${serif.variable} ${sans.variable} ${mono.variable}`}>{children}</div>
  );
}
