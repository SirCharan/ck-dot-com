import { Geist, Geist_Mono } from "next/font/google";

// Stocky Signals only: loaded by app/stocky-signals/layout.tsx, so the rest of the site never fetches them.
export const sxSans = Geist({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--sx-font-sans", display: "swap" });
export const sxMono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--sx-font-mono", display: "swap" });
