// Lineups are pinned by id. Picked 2026-12-03 by the rule "return / max drawdown, 6+ months live".
// Not re-ranked on each build. Names and ids stay in this script and never reach the emitted JSON.
export const ALGOS = [
  // option buying
  { slug: "burst-rr-1-2-25percent-sl", name: "Burst RR 1:2 (25% SL)", algoId: "685848b09edddcb829103b9b", maxAllocation: 300000 },
  { slug: "skewhunter-tsl", name: "SkewHunter TSL", algoId: "683c633ced2623775f750344", maxAllocation: 500000 },
  // option selling
  { slug: "iv-imbalance-credit-spread-overnight", name: "IV-Imbalance Credit Spread Overnight", algoId: "687d0a309107a80e07401e5d", maxAllocation: 320000 },
  { slug: "zen-credit-spread-overnight", name: "Zen Credit Spread Overnight", algoId: "68596cd26aa2cba24bbb67da", maxAllocation: 320000 },
  { slug: "convex-credit-spread-overnight", name: "Convex Credit Spread Overnight", algoId: "68b09f187df2142799a9fa82", maxAllocation: 320000 },
  { slug: "vega-shift-credit-spread-expiry", name: "Vega-Shift Credit Spread Expiry", algoId: "692581dc0397e05e57273de1", maxAllocation: 320000 },
  { slug: "delta-rotation-credit-spread-expiry", name: "Delta-Rotation Credit Spread Expiry", algoId: "692811d5b3dc6cfbe85053a2", maxAllocation: 320000 },
  // stocks
  { slug: "entropy-managed-growth-value", name: "Entropy-Managed Growth Value", algoId: "6acdcf14190370e663ecfa19", maxAllocation: 10000000 },
  { slug: "momentum-shield", name: "Momentum Shield", algoId: "6ab677e79f031d859bcdf688", maxAllocation: 10000000 },
  { slug: "value-guard", name: "Value Guard", algoId: "6ab671e26c1e4fca777862bb", maxAllocation: 10000000 },
  { slug: "quality-leaders", name: "Quality Leaders", algoId: "6ab675ed9f031d859bcde8f3", maxAllocation: 10000000 },
  { slug: "earnings-growth-momentum", name: "Earnings Growth Momentum", algoId: "6ac8906c190370e663ecbf88", maxAllocation: 10000000 },
  // swing
  { slug: "btst", name: "BTST", algoId: "65414fc4b5bd8df987400e86", maxAllocation: 100000 },
  { slug: "stratzy-fund", name: "Stratzy Fund", algoId: "6718d36f2d4446506f2476dc", maxAllocation: 1000000 },
  { slug: "nifty-champions", name: "NIFTY Champions", algoId: "694e19bfb9f57f76764cdf95", maxAllocation: 1000000 },
  { slug: "stocks-select", name: "Stocks Select", algoId: "66547ff9d66d34c991c0982c", maxAllocation: 500000 },
  { slug: "nifty-bellwether", name: "NIFTY Bellwether", algoId: "694e1a84b9f57f76764cdf97", maxAllocation: 1000000 },
];
export const PLANS = {
  "option-buying": ["burst-rr-1-2-25percent-sl", "skewhunter-tsl"],
  "option-selling": ["iv-imbalance-credit-spread-overnight", "zen-credit-spread-overnight", "convex-credit-spread-overnight", "vega-shift-credit-spread-expiry", "delta-rotation-credit-spread-expiry"],
  stocks: ["entropy-managed-growth-value", "momentum-shield", "value-guard", "quality-leaders", "earnings-growth-momentum"],
  swing: ["btst", "stratzy-fund", "nifty-champions", "stocks-select", "nifty-bellwether"],
};
