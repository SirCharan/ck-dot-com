import { Footer, Header } from "@/signals/Shell";
import { sxMono, sxSans } from "@/stocky/fonts";
import "@/paper/pages/track-record/track-record.css";
import "@/stocky/tokens.css";
import "@/stocky/sx.css";
import "@/signals/signals.css";

/** Standalone dark product shell for every /stocky-signals route: own header, footer and theme. data-pc keeps the site cursor. */
export default function StockyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`sg ${sxSans.variable} ${sxMono.variable}`} data-pc="">
      <a href="#sg-main" className="sg-skip">
        Skip to content
      </a>
      <Header />
      <main id="sg-main">{children}</main>
      <Footer />
    </div>
  );
}
