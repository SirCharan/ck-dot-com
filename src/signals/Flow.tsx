import { User } from "lucide-react";

// Marks are saved once under public/images/signals/sources; nothing is fetched from third parties at runtime.
const TILES: { label: string; short: string; marks: string[] }[] = [
  { label: "News", short: "News", marks: ["moneycontrol", "etnow", "livemint"] },
  { label: "Research", short: "Research", marks: ["tijori", "tickertape"] },
  { label: "Option data", short: "Options", marks: ["sensibull", "opstra"] },
  { label: "Quant analysis", short: "Quant", marks: ["trendlyne"] },
  { label: "Fundamental analysis", short: "Fundamentals", marks: ["screener", "stockedge"] },
  { label: "Chart technical analysis", short: "Charts", marks: ["tradingview", "chartink"] },
];

const LABEL = "News, research, option data, quant analysis, fundamental analysis and chart technical analysis, from sources such as Moneycontrol, ET Now, LiveMint, Tijori, Tickertape, Sensibull, Opstra, Trendlyne, Screener, StockEdge, TradingView and Chartink flow into Claude, which sends a buy or sell signal to you";

// Funnel: one path per tile, drops straight down from the tile's centre then bends into the hub's top centre (x 300).
const funnel = (i: number) => {
  const x = (i + 0.5) * 100;
  return `M ${x} 0 C ${x} 58, 300 42, 300 100`;
};

// Phones: three sources each side (the two longest labels split across sides), wired into Claude in the middle. Rows sit at y 20, 64, 108 of a 128-high column; the hub's centre is y 64.
const ROWS = [20, 64, 108];
const wire = (y: number) => (y === 64 ? "M0 64 H24" : `M0 ${y} C14 ${y}, 10 64, 24 64`);

function Source({ t, side }: { t: (typeof TILES)[number]; side: "l" | "r" }) {
  return (
    <li className={`sg-fm-src sg-fm-src-${side}`}>
      <span className="sg-fm-chip">
        <img src={`/images/signals/sources/${t.marks[0]}.png`} width={32} height={32} loading="lazy" alt="" />
      </span>
      <span className="sg-fm-label">{t.short}</span>
    </li>
  );
}

/** The phone version of the diagram: one centred graphic, shown below 600px in place of the six-column one. */
function FlowPhone() {
  return (
    <div className="sg-fm" aria-hidden="true">
      <div className="sg-fm-top">
        <ul className="sg-fm-col">{[TILES[0], TILES[4], TILES[2]].map((t) => <Source key={t.label} t={t} side="l" />)}</ul>
        <svg className="sg-fm-wires" viewBox="0 0 24 128" preserveAspectRatio="none">
          {ROWS.map((y, i) => <path key={y} className="sg-dash sg-dash-in" d={wire(y)} style={{ animationDelay: `${i * 0.2}s` }} />)}
        </svg>
        <div className="sg-fm-hub"><img src="/images/signals/claude-color.svg" width={36} height={36} alt="" /></div>
        <svg className="sg-fm-wires sg-fm-wires-r" viewBox="0 0 24 128" preserveAspectRatio="none">
          {ROWS.map((y, i) => <path key={y} className="sg-dash sg-dash-in" d={wire(y)} style={{ animationDelay: `${i * 0.2 + 0.1}s` }} />)}
        </svg>
        <ul className="sg-fm-col">{[TILES[3], TILES[1], TILES[5]].map((t) => <Source key={t.label} t={t} side="r" />)}</ul>
      </div>
      <svg className="sg-fm-stem" width="2" height="16" viewBox="0 0 2 16" preserveAspectRatio="none"><line className="sg-dash sg-dash-out" x1="1" y1="0" x2="1" y2="16" /></svg>
      <div className="sg-fm-out">
        <span className="sg-fm-sig"><span className="sg-buy">BUY</span><span className="sg-fm-slash">/</span><span className="sg-sell">SELL</span></span>
        <span className="sg-fm-to">
          <svg className="sg-fm-link" width="24" height="2" viewBox="0 0 24 2" preserveAspectRatio="none"><line className="sg-dash sg-dash-out" x1="0" y1="1" x2="24" y2="1" /></svg>
          <span className="sg-you-ico"><User size={18} strokeWidth={1.75} /></span>
          <span className="sg-fm-you">You</span>
        </span>
      </div>
    </div>
  );
}

export default function Flow() {
  return (
    <div className="sg-flow" role="img" aria-label={LABEL}>
      <FlowPhone />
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
        <svg className="sg-wire sg-wire-in" width="2" height="28" viewBox="0 0 2 28"><line className="sg-dash sg-dash-in" x1="1" y1="0" x2="1" y2="28" /></svg>
        <div className="sg-hub"><img src="/images/signals/claude-color.svg" width={40} height={40} alt="" /></div>
        <svg className="sg-wire" width="2" height="28" viewBox="0 0 2 28"><line className="sg-dash sg-dash-out" x1="1" y1="0" x2="1" y2="28" /></svg>
        <div className="sg-pill"><span className="sg-buy">BUY</span> / <span className="sg-sell">SELL</span></div>
        <svg className="sg-wire" width="2" height="28" viewBox="0 0 2 28"><line className="sg-dash sg-dash-out" x1="1" y1="0" x2="1" y2="28" /></svg>
        <div className="sg-you">
          <span className="sg-you-ico"><User size={20} strokeWidth={1.75} /></span>
          <span className="sg-you-label">You</span>
        </div>
      </div>
    </div>
  );
}
