import { STOCKY_SIGNALS_TELEGRAM_URL } from "./data";

/** Renders only once STOCKY_SIGNALS_TELEGRAM_URL is set in data.ts. Empty means no button. */
export default function TelegramButton({ url = STOCKY_SIGNALS_TELEGRAM_URL }: { url?: string }) {
  if (!url) return null;
  return (
    <a className="ss-btn" href={url} target="_blank" rel="noopener noreferrer">
      Join on Telegram
    </a>
  );
}
