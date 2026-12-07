import { BarChart3, Calculator, CandlestickChart, Database, Newspaper, Search, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// x = tile centre, y = tile top, both in % of the diagram box; tiles sit on a shallow arc.
const TILES: { label: string; Icon: LucideIcon; x: number; y: number }[] = [
  { label: "News", Icon: Newspaper, x: 9, y: 6 },
  { label: "Research", Icon: Search, x: 25.5, y: 2 },
  { label: "Option data", Icon: Database, x: 42, y: 0 },
  { label: "Quant analysis", Icon: Calculator, x: 58, y: 0 },
  { label: "Fundamental analysis", Icon: BarChart3, x: 74.5, y: 2 },
  { label: "Chart technical analysis", Icon: CandlestickChart, x: 91, y: 6 },
];

const LABEL = "News, research, option data, quant analysis, fundamental analysis and chart technical analysis flow into Claude, which sends a buy or sell signal to you";

export default function Flow() {
  return (
    <div className="sg-flow" role="img" aria-label={LABEL}>
      <div className="sg-flow-in" aria-hidden="true">
        <svg className="sg-wires" viewBox="0 0 100 100" preserveAspectRatio="none">
          {TILES.map((t, i) => (
            <line key={t.label} className="sg-dash sg-dash-in" x1={t.x} y1={t.y + 22} x2={50} y2={44} style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
          <line className="sg-dash sg-dash-out" x1={50} y1={60} x2={50} y2={82} />
        </svg>

        <div className="sg-tiles">
        {TILES.map((t) => (
          <div key={t.label} className="sg-tile" style={{ "--x": `${t.x}%`, "--y": `${t.y}%` } as React.CSSProperties}>
            <span className="sg-tile-ico"><t.Icon size={22} strokeWidth={1.75} /></span>
            <span className="sg-tile-label">{t.label}</span>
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
