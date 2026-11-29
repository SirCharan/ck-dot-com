"use client";

import { useState } from "react";

const LONG_STRIKE = 27;
const SHORT_STRIKE = 60;
const NET_PREMIUM = 6;
const MAX_PROFIT = SHORT_STRIKE - LONG_STRIKE - NET_PREMIUM; // 27
const MAX_LOSS = -NET_PREMIUM; // -6
const BREAKEVEN = LONG_STRIKE + NET_PREMIUM; // 33

// Chart dimensions
const W = 680;
const H = 340;
const PAD = { top: 20, right: 30, bottom: 45, left: 55 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

// Data range
const X_MIN = 0;
const X_MAX = 90;
const Y_MIN = -10;
const Y_MAX = 35;

function scaleX(val: number) {
  return PAD.left + ((val - X_MIN) / (X_MAX - X_MIN)) * PLOT_W;
}

function scaleY(val: number) {
  return PAD.top + ((Y_MAX - val) / (Y_MAX - Y_MIN)) * PLOT_H;
}

function payoff(spot: number): number {
  if (spot <= LONG_STRIKE) return MAX_LOSS;
  if (spot >= SHORT_STRIKE) return MAX_PROFIT;
  return spot - LONG_STRIKE - NET_PREMIUM;
}

// Generate payoff path points
function getPayoffPoints(): string {
  const points: string[] = [];
  for (let x = X_MIN; x <= X_MAX; x += 0.5) {
    points.push(`${scaleX(x)},${scaleY(payoff(x))}`);
  }
  return points.join(" ");
}

// Generate filled area path (area under curve to zero line)
function getAreaPath(): string {
  const zeroY = scaleY(0);
  let d = `M ${scaleX(X_MIN)},${zeroY}`;

  for (let x = X_MIN; x <= X_MAX; x += 0.5) {
    const y = payoff(x);
    d += ` L ${scaleX(x)},${scaleY(y)}`;
  }

  d += ` L ${scaleX(X_MAX)},${zeroY} Z`;
  return d;
}

// Grid lines
const Y_TICKS = [-10, -5, 0, 5, 10, 15, 20, 25, 30, 35];
const X_TICKS = [0, 10, 20, 27, 33, 40, 50, 60, 70, 80, 90];

export function HypeTradePayoff() {
  const [hover, setHover] = useState<{ x: number; y: number; spot: number; pnl: number } | null>(null);

  function handleMouseMove(e: React.MouseEvent<SVGSVGElement>) {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const svgX = (clientX / rect.width) * W;
    const spot = X_MIN + ((svgX - PAD.left) / PLOT_W) * (X_MAX - X_MIN);

    if (spot < X_MIN || spot > X_MAX) {
      setHover(null);
      return;
    }

    const pnl = payoff(spot);
    setHover({ x: scaleX(spot), y: scaleY(pnl), spot, pnl });
  }

  return (
    <div className="bl-ch">
      {/* Stats row */}
      <div className="bl-ch-stats">
        <div className="bl-ch-stat">
          <span className="bl-ch-label">Max profit</span>
          <span className="bl-ch-value bl-ch-pos">${MAX_PROFIT}.00</span>
        </div>
        <div className="bl-ch-stat">
          <span className="bl-ch-label">Max loss</span>
          <span className="bl-ch-value bl-ch-neg">-${NET_PREMIUM}.00</span>
        </div>
      </div>

      {/* Chart */}
      <div className="bl-ch-chart" data-lenis-prevent tabIndex={0} role="region" aria-label="Chart, scrolls sideways">
        <p className="bl-ch-cap">Payoff at expiry of the call spread, by HYPE spot price</p>
        <svg
          role="img"
          aria-label="Call spread payoff chart"
          viewBox={`0 0 ${W} ${H}`}
          className="bl-ch-svg"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHover(null)}
        >
          {/* Grid lines */}
          {Y_TICKS.map((y) => (
            <line
              key={`gy-${y}`}
              x1={PAD.left}
              y1={scaleY(y)}
              x2={W - PAD.right}
              y2={scaleY(y)}
              className={y === 0 ? "bl-ch-zero" : "bl-ch-grid"}
              strokeDasharray={y === 0 ? "4 3" : "2 4"}
            />
          ))}
          {X_TICKS.map((x) => (
            <line
              key={`gx-${x}`}
              x1={scaleX(x)}
              y1={PAD.top}
              x2={scaleX(x)}
              y2={H - PAD.bottom}
              className="bl-ch-grid"
              strokeDasharray="2 4"
            />
          ))}

          {/* Filled area — split into profit (above zero) and loss (below zero) */}
          <defs>
            <clipPath id="profit-clip">
              <rect x={PAD.left} y={PAD.top} width={PLOT_W} height={scaleY(0) - PAD.top} />
            </clipPath>
            <clipPath id="loss-clip">
              <rect x={PAD.left} y={scaleY(0)} width={PLOT_W} height={H - PAD.bottom - scaleY(0)} />
            </clipPath>
          </defs>

          <path d={getAreaPath()} className="bl-ch-up" clipPath="url(#profit-clip)" />
          <path d={getAreaPath()} className="bl-ch-dn" clipPath="url(#loss-clip)" />

          {/* Payoff line */}
          <polyline
            points={getPayoffPoints()}
            fill="none"
            className="bl-ch-line"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Breakeven dot */}
          <circle cx={scaleX(BREAKEVEN)} cy={scaleY(0)} r="4" className="bl-ch-dot" />

          {/* Y-axis labels */}
          {Y_TICKS.filter((y) => y % 5 === 0).map((y) => (
            <text
              key={`yl-${y}`}
              x={PAD.left - 10}
              y={scaleY(y) + 4}
              textAnchor="end"
              fontSize="11"
              className="bl-ch-tick"
            >
              {y}
            </text>
          ))}

          {/* X-axis labels */}
          {X_TICKS.map((x) => (
            <text
              key={`xl-${x}`}
              x={scaleX(x)}
              y={H - PAD.bottom + 18}
              textAnchor="middle"
              fontSize="11"
              className="bl-ch-tick"
            >
              {x}
            </text>
          ))}

          {/* Axis labels */}
          <text
            x={W / 2}
            y={H - 4}
            textAnchor="middle"
            fontSize="12"
            className="bl-ch-axis"
          >
            Spot Price
          </text>
          <text
            x={14}
            y={H / 2}
            textAnchor="middle"
            fontSize="12"
            className="bl-ch-axis"
            transform={`rotate(-90, 14, ${H / 2})`}
          >
            P/L
          </text>

          {/* Hover crosshair */}
          {hover && (
            <>
              <line
                x1={hover.x}
                y1={PAD.top}
                x2={hover.x}
                y2={H - PAD.bottom}
                className="bl-ch-cross"
                strokeDasharray="3 3"
              />
              <circle cx={hover.x} cy={hover.y} r="5" className="bl-ch-dot bl-ch-dot-hover" strokeWidth="2" />
              <rect
                x={hover.x + 10}
                y={hover.y - 30}
                width="110"
                height="36"
                rx="4"
                className="bl-ch-tip"
              />
              <text x={hover.x + 16} y={hover.y - 14} fontSize="11" className="bl-ch-axis">
                HYPE: ${hover.spot.toFixed(1)}
              </text>
              <text
                x={hover.x + 16}
                y={hover.y - 1}
                fontSize="11"
                fontWeight="600"
                className={hover.pnl >= 0 ? "bl-ch-pos" : "bl-ch-neg"}
              >
                P/L: ${hover.pnl >= 0 ? "+" : ""}{hover.pnl.toFixed(2)}
              </text>
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
