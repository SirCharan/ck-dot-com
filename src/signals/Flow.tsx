import { User } from "lucide-react";

type Src = { file: string; name: string };
const MC: Src = { file: "moneycontrol", name: "Moneycontrol" };
const ET: Src = { file: "etnow", name: "ET Now" };
const TJ: Src = { file: "tijori", name: "Tijori" };
const SB: Src = { file: "sensibull", name: "Sensibull" };
const TL: Src = { file: "trendlyne", name: "Trendlyne" };
const SC: Src = { file: "screener", name: "Screener" };
const TV: Src = { file: "tradingview", name: "TradingView" };

// x = tile centre, y = tile top, both in % of the diagram box; tiles sit on a shallow arc.
const TILES: { label: string; src: Src[]; x: number; y: number }[] = [
  { label: "News", src: [MC, ET], x: 9, y: 6 },
  { label: "Research", src: [TJ], x: 25.5, y: 2 },
  { label: "Option data", src: [SB], x: 42, y: 0 },
  { label: "Quant analysis", src: [TL], x: 58, y: 0 },
  { label: "Fundamental analysis", src: [SC], x: 74.5, y: 2 },
  { label: "Chart technical analysis", src: [TV], x: 91, y: 6 },
];

const LABEL = "News, research, option data, quant analysis, fundamental analysis and chart technical analysis, from sources such as Moneycontrol, ET Now, Tijori, Sensibull, Trendlyne, Screener and TradingView flow into Claude, which sends a buy or sell signal to you";

export default function Flow() {
  return (
    <div className="sg-flow" role="img" aria-label={LABEL}>
      <div className="sg-flow-in" aria-hidden="true">
        <svg className="sg-wires" viewBox="0 0 100 100" preserveAspectRatio="none">
          {TILES.map((t, i) => (
            <line key={t.label} className="sg-dash sg-dash-in" x1={t.x} y1={t.y + 34} x2={50} y2={47} style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
          <line className="sg-dash sg-dash-out" x1={50} y1={65} x2={50} y2={85} />
        </svg>

        <div className="sg-tiles">
        {TILES.map((t) => (
          <div key={t.label} className={`sg-tile${t.src.length > 1 ? " sg-tile-wide" : ""}`} style={{ "--x": `${t.x}%`, "--y": `${t.y}%` } as React.CSSProperties}>
            <span className="sg-tile-ico">
              {t.src.map((s) => (
                <img key={s.file} src={`/images/signals/sources/${s.file}.png`} width={32} height={32} loading="lazy" alt="" />
              ))}
            </span>
            <span className="sg-tile-label">{t.label}</span>
            <span className="sg-tile-src">{t.src.map((s) => s.name).join(" · ")}</span>
          </div>
        ))}
        </div>

        <svg className="sg-wire" width="2" height="32" viewBox="0 0 2 32"><line className="sg-dash sg-dash-in" x1="1" y1="0" x2="1" y2="32" /></svg>
        <div className="sg-hub"><span className="sg-hub-logo" /></div>
        <svg className="sg-wire" width="2" height="32" viewBox="0 0 2 32"><line className="sg-dash sg-dash-out" x1="1" y1="0" x2="1" y2="32" /></svg>
        <div className="sg-pill"><span className="sg-buy">BUY</span> / <span className="sg-sell">SELL</span></div>
        <svg className="sg-wire" width="2" height="32" viewBox="0 0 2 32"><line className="sg-dash sg-dash-out" x1="1" y1="0" x2="1" y2="32" /></svg>
        <div className="sg-you">
          <span className="sg-you-ico"><User size={20} strokeWidth={1.75} /></span>
          <span className="sg-tile-label">You</span>
        </div>
      </div>
    </div>
  );
}
