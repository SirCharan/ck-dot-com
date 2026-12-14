// Lineups are pinned by id. Picked 2026-12-03 by the rule "return / max drawdown, 6+ months live".
// Only the two NIFTY option plans have a trade log on /signals/performance. Not re-ranked on each build. Names and ids stay in this script and never reach the emitted JSON.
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
];
export const PLANS = {
  "option-buying": ["burst-rr-1-2-25percent-sl", "skewhunter-tsl"],
  "option-selling": ["iv-imbalance-credit-spread-overnight", "zen-credit-spread-overnight", "convex-credit-spread-overnight", "vega-shift-credit-spread-expiry", "delta-rotation-credit-spread-expiry"],
};
