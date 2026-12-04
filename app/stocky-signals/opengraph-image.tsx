import { ogResponse, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const runtime = "nodejs";
export const alt = "Stocky Signals: trade signals on Telegram, opening soon";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OG() {
  return ogResponse({ kicker: "charandeepkapoor.com", title: "Stocky Signals", stat: "Every trade from four plans, on Telegram. Opening soon." });
}
