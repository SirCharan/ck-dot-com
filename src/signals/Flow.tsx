import { User } from "lucide-react";

// Marks are saved once under public/images/signals/sources; nothing is fetched from third parties at runtime.
const TILES: { label: string; marks: string[] }[] = [
  { label: "News", marks: ["moneycontrol", "etnow", "livemint"] },
  { label: "Research", marks: ["tijori", "tickertape"] },
  { label: "Option data", marks: ["sensibull", "opstra"] },
  { label: "Quant analysis", marks: ["trendlyne"] },
  { label: "Fundamental analysis", marks: ["screener", "stockedge"] },
  { label: "Chart technical analysis", marks: ["tradingview", "chartink"] },
];

const LABEL = "News, research, option data, quant analysis, fundamental analysis and chart technical analysis, from sources such as Moneycontrol, ET Now, LiveMint, Tijori, Tickertape, Sensibull, Opstra, Trendlyne, Screener, StockEdge, TradingView and Chartink flow into Claude, which sends a buy or sell signal to you";

// Funnel: one path per tile, drops straight down from the tile's centre then bends into the hub's top centre (x 300).
const funnel = (i: number) => {
  const x = (i + 0.5) * 100;
  return `M ${x} 0 C ${x} 58, 300 42, 300 100`;
};

export default function Flow() {
  return (
    <div className="sg-flow" role="img" aria-label={LABEL}>
      <div className="sg-flow-in" aria-hidden="true">
        <div className="sg-tiles">
          {TILES.map((t) => (
            <div key={t.label} className="sg-tile">
              <span className="sg-chips">
                {t.marks.map((m) => (
                  <span key={m} className="sg-chip">
                    <img src={`/images/signals/sources/${m}.png`} width={32} height={32} loading="lazy" alt="" />
                  </span>
                ))}
              </span>
              <span className="sg-tile-label">{t.label}</span>
            </div>
          ))}
        </div>

        <svg className="sg-funnel" viewBox="0 0 600 100" preserveAspectRatio="none">
          {TILES.map((t, i) => (
            <path key={t.label} className="sg-dash sg-dash-in" d={funnel(i)} style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </svg>
        <svg className="sg-wire sg-wire-in" width="2" height="28" viewBox="0 0 2 28" preserveAspectRatio="none"><line className="sg-dash sg-dash-in" x1="1" y1="0" x2="1" y2="28" /></svg>
        {/* phones: the inputs meet above the middle and turn left into the hub, which leads the row */}
        <svg className="sg-elbow" width="112" height="18" viewBox="0 0 112 18" preserveAspectRatio="none"><path className="sg-dash sg-dash-in" d="M111 0 V5 Q111 9 107 9 H5 Q1 9 1 13 V18" /></svg>
        {/* hub, signal and you: a column on wide screens (display: contents), one row on phones */}
        <div className="sg-out">
          <div className="sg-hub"><img src="/images/signals/claude-color.svg" width={40} height={40} alt="" /></div>
          <svg className="sg-wire" width="2" height="28" viewBox="0 0 2 28" preserveAspectRatio="none"><line className="sg-dash sg-dash-out" x1="1" y1="0" x2="1" y2="28" /></svg>
          <svg className="sg-hwire" width="24" height="2" viewBox="0 0 24 2" preserveAspectRatio="none"><line className="sg-dash sg-dash-out" x1="0" y1="1" x2="24" y2="1" /></svg>
          <div className="sg-pill"><span className="sg-buy">BUY</span> / <span className="sg-sell">SELL</span></div>
          <svg className="sg-wire" width="2" height="28" viewBox="0 0 2 28" preserveAspectRatio="none"><line className="sg-dash sg-dash-out" x1="1" y1="0" x2="1" y2="28" /></svg>
          <svg className="sg-hwire" width="24" height="2" viewBox="0 0 24 2" preserveAspectRatio="none"><line className="sg-dash sg-dash-out" x1="0" y1="1" x2="24" y2="1" /></svg>
          <div className="sg-you">
            <span className="sg-you-ico"><User size={20} strokeWidth={1.75} /></span>
            <span className="sg-you-label">You</span>
          </div>
        </div>
      </div>
    </div>
  );
}
