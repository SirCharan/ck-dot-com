import { ogResponse, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const runtime = "nodejs";
export const alt = "Stocky Signals: back soon";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OG() {
  return ogResponse({ kicker: "charandeepkapoor.com", title: "Stocky Signals", stat: "Trade signals on Telegram, with a risk layer in between. Back soon." });
}
