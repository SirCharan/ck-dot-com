import { Footer, Header } from "@/stocky/components/Shell";
import { sxMono, sxSans } from "@/stocky/fonts";
import "@/paper/pages/track-record/track-record.css";
import "@/stocky/tokens.css";
import "@/stocky/sx.css";

/** Standalone product shell for every /stocky-signals route: own header, footer and theme. data-pc keeps the site cursor. */
export default function StockyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`sx ${sxSans.variable} ${sxMono.variable}`} data-pc="">
      <a href="#sx-main" className="sx-skip">
        Skip to content
      </a>
      <Header />
      <main id="sx-main" className="sx-main tr-root">
        {children}
      </main>
      <Footer />
    </div>
  );
}
