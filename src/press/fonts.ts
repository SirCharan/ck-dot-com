import { Instrument_Sans, Instrument_Serif, IBM_Plex_Mono } from "next/font/google";

export const pressSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--press-sans",
  display: "swap",
});

export const pressMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--press-mono",
  display: "swap",
});

// Display face for the whole shell. Instrument Serif ships a single 400 weight and no
// italic is loaded: display headlines are never italic and never faux-bold.
export const pressDisplay = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal"],
  variable: "--press-display",
  display: "swap",
});
