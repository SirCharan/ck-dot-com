import { ogResponse, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const runtime = "nodejs";
export const alt = "Stocky Signals: the trades I place, sent to Telegram";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OG() {
  return ogResponse({ kicker: "charandeepkapoor.com", title: "Stocky Signals", stat: "The trades I place, sent to Telegram. From ₹299 a month." });
}
