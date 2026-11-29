export const SITE = {
  name: "Charandeep Kapoor",
  handle: "yourasianquant",
  email: "",
  location: "India",
  socials: {
    linkedin: "https://www.linkedin.com/in/charandeep-kapoor/",
    twitter: "https://x.com/yourasianquant",
    telegram: "https://t.me/charandeep_kapoor",
    github: "https://github.com/SirCharan",
    calendly: "https://calendly.com/charan-kapoor/30min",
    // Confirmed by ck 2026-07-10.
    topmate: "https://topmate.io/charandeep_kapoor",
  },
} as const;

export const HERO = {
  lede:
    "AI Product Manager at Delta Exchange. I build perpetuals and AI-driven trading systems, and run a Claude-powered bot trading real capital across crypto and Indian equities.",
  kicker: "Delta Exchange",
} as const;

// Headline proof numbers for the data-forward hero. Stocky figures mirror
// src/data/stocky-pnl.json (refresh via `npm run pull:pnl`); Timelock numbers
// come from the EXPERIENCE entry below.
export interface HeroStat {
  value: string;
  label: string;
  sub: string;
  href?: string;
  tone?: "pos" | "accent" | "neutral";
}

const STOCKY_VERIFIED =
  "https://web.sensibull.com/verified-pnl/imported-hare/longterm-pnl";

export const HERO_STATS: HeroStat[] = [
  { value: "+110%", label: "Stocky AI ROI", sub: "₹15L → ₹31.57L · verified", href: STOCKY_VERIFIED, tone: "pos" },
  { value: "2.29", label: "Sharpe ratio", sub: "Stocky AI", href: STOCKY_VERIFIED, tone: "accent" },
  { value: "73%", label: "Win rate", sub: "Stocky AI", href: STOCKY_VERIFIED, tone: "accent" },
  { value: "$7.3M", label: "Timelock volume", sub: "$2M TVL · 1k+ users", href: "https://perps.timelock.trade/", tone: "neutral" },
];

export const BIO = {
  paragraphs: [
    "I'm an AI Product Manager at Delta Exchange, building perpetual futures and AI-driven trading tools at India's largest crypto derivatives exchange. Earlier I founded Timelock Trade (oracle-less, liquidation-free derivatives) and led 0→1 DeFi products at Diffusion Labs, with earlier stints at Stader, Heru, and Tykhe Ventures.",
    "I blend math and finance to ship products and quant strategies that live at the intersection of models and markets, from protocol design to Claude-driven bots that trade real capital.",
  ],
  highlights: [
    "AI Product Manager, Delta Exchange, perpetuals and AI-driven trading products.",
    "Built Stocky: fine-tuned Claude on a custom Zerodha MCP, ₹15L → ₹31.57L (+110% / ₹16.57L profit), Sharpe 2.29, 73% win rate.",
    "Founded Timelock Trade, oracle-less, liquidation-free perps & options. $7.3M volume · $2M TVL · 1,000+ users.",
    "B.Tech, IIT Kanpur. JEE Advanced AIR 638 (99.96%ile). National Maths Olympiad AIR 3.",
  ],
} as const;

export interface Experience {
  company: string;
  position: string;
  duration: string;
  one: string;
  bullets?: { html: string }[];
}

export const EXPERIENCE: Experience[] = [
  {
    company: "Delta Exchange",
    position: "AI Product Manager",
    duration: "Apr 2026 – Present",
    one:
      "Building perpetuals and AI-driven trading products at India's largest crypto derivatives exchange.",
    bullets: [
      { html: "Product for AI / LLM features across the trading, signals and research stack." },
      { html: "Perpetual futures and options on crypto, design, growth and quant tooling." },
    ],
  },
  {
    company: "Drishti",
    position: "Creator · AI Trading Signals",
    duration: "Apr 2026 – Present",
    one:
      "Built and run Drishti, a live, LLM-driven trading-signal system for Delta crypto perpetuals.",
    bullets: [
      { html: "Claude-driven signals on a 15-minute, regime-aware cycle across 8 perpetual markets." },
      { html: "Live executor places real, risk-managed orders (reduce-only SL/TP) on Delta." },
      { html: '<a href="https://drishti-beryl.vercel.app">Live dashboard</a>, signals, equity curve and stats, updated continuously.' },
    ],
  },
  {
    company: "Timelock Trade",
    position: "Founder / Product",
    duration: "Apr 2025 – Apr 2026",
    one:
      "Bootstrapped Timelock and led 6 across tech, product, design, BD and marketing.",
    bullets: [
      { html: "House of Finance (perps, options, prediction markets, binary options), decentralized, oracle-less, liquidation-free." },
      { html: "$7.3M trading volume · $2M TVL · 1,000+ active users on Monad testnet." },
      { html: '<a href="https://docs.timelock.trade/docs">Docs</a> · <a href="https://perps.timelock.trade/">Perps</a> · <a href="https://swap.timelock.trade/">Swap</a>' },
    ],
  },
  {
    company: "Diffusion Labs",
    position: "Product Manager",
    duration: "Dec 2023 – Apr 2025",
    one: "0→1 product lead for DeFi protocols, prediction markets and liquidation-free lending.",
    bullets: [
      { html: "Defined roadmap and led a 15-person team across product, eng, design and growth for Methlab." },
      { html: "Scaled Methlab to 20,000+ users and $50M TVL in 6 months." },
      { html: 'Launched <a href="https://puffthedragon.xyz/">Puff</a>, a +EV prediction marketplace, $75M market cap, $2.5M revenue.' },
    ],
  },
  {
    company: "Delta Exchange",
    position: "Product & Growth",
    duration: "Jun 2023 – Jul 2024",
    one: "Led socials and education; traded live algos on BTC and ETH.",
    bullets: [
      { html: '<strong>BTC ATM Short Straddles</strong>, 2,860% return in 1 year (<a href="https://www.delta.exchange/blog/the-algo-trading-strategy-which-made-2860-returns-in-the-past-2-years">blog</a>).' },
      { html: '<strong>Refined MACD</strong>, 100% in 2 years (<a href="https://www.delta.exchange/blog/optimising-returns-pairing-ma-crossovers-with-a-trend-indicator?category=all">blog</a>).' },
      { html: "Grew YouTube from 3K → 25K subscribers (+733%) in ~6 months." },
    ],
  },
  {
    company: "Stader Labs",
    position: "Analyst",
    duration: "Mar 2023 – Nov 2023",
    one: "On-chain analytics and treasury optimization for multi-chain staking.",
  },
  {
    company: "Heru Finance",
    position: "Trader & Investment Analyst",
    duration: "May 2022 – Feb 2023",
    one: "Ran a $500K fund targeting >30% delta-neutral yields; hedged >$5M of portfolio exposures.",
  },
  {
    company: "Tykhe Block Ventures",
    position: "VC Analyst",
    duration: "Mar 2022 – Nov 2023",
    one: "Technical due diligence on DeFi protocols; supported NFTPerp on derivative pricing.",
  },
];

export interface Tool {
  title: string;
  one: string;
  long?: string[];
  live?: string;
  liveLabel?: string;
  github?: string;
  latest?: string;
  latestLabel?: string;
  verified?: string;
  tags?: string[];
  /** Drives the /work status seal: live (go) · verified (metal) · archived and building (mute). */
  status: "live" | "verified" | "archived" | "building";
  /** Cover image under /images/work/<slug>/ for the featured plates. */
  cover?: string;
  /** Internal case-study / detail route. */
  detail?: string;
  /** Era key on the /work timeline (see ERAS). Omitted entries land in "Also". */
  era?: EraKey;
}

export type EraKey = "delta" | "timelock" | "diffusion" | "deltaConsult" | "heru";

/** Newest first. Names and dates from content/resume.md. */
export const ERAS: { key: EraKey; company: string; role: string; dates: string }[] = [
  { key: "delta", company: "Delta Exchange", role: "AI Product Manager", dates: "Apr 2026 – present" },
  { key: "timelock", company: "Timelock Trade", role: "Founder", dates: "Apr 2025 – Apr 2026" },
  { key: "diffusion", company: "Diffusion Labs", role: "Product Manager", dates: "Dec 2023 – Apr 2025" },
  { key: "deltaConsult", company: "Delta Exchange", role: "Product & Growth Consultant", dates: "Jun 2023 – Jul 2024" },
  { key: "heru", company: "Heru Finance", role: "Trader & Investment Analyst", dates: "May 2022 – Feb 2023" },
];

export const SKILLS: { group: string; items: string[] }[] = [
  {
    group: "AI / LLM",
    items: [
      "Claude (Opus/Sonnet)",
      "Prompt & context engineering",
      "Model Context Protocol (MCP)",
      "RAG / vector search",
      "Agentic tool-calling",
      "Cost-aware model routing",
    ],
  },
  {
    group: "Markets & quant",
    items: [
      "Perpetual futures & options",
      "Options pricing (Black-Scholes)",
      "Delta-neutral strategies",
      "Backtesting & signal research",
      "Risk management",
    ],
  },
  {
    group: "Build",
    items: [
      "Next.js / React / TypeScript",
      "Python",
      "Solidity / DeFi",
      "Vercel / Cloudflare",
      "Redis / vector DBs",
    ],
  },
  {
    group: "Product",
    items: ["0-to-1 product", "Team leadership", "GTM & growth", "Protocol design"],
  },
];

// Filter pills for the Proof-of-Work grid (order matters; "All" is implicit).
export const TOOL_TAGS = ["Delta", "Markets", "AI", "Tools", "Sites"] as const;

export const TOOLS: Tool[] = [
  {
    title: "Drishti",
    era: "delta",
    one: "Live LLM-driven trading signals for Delta crypto perpetuals: 15-min regime-aware cycles with a real-money executor. The public ledger at drishtisignals.in shows about a 60% win rate over 2,500+ decisive signals (all-time, Nov 2026). Android app on Google Play.",
    live: "https://drishti-beryl.vercel.app",
    liveLabel: "Live",
    tags: ["Delta", "AI"],
    status: "live",
    cover: "/images/work/drishti/feed.png",
    detail: "/work/drishti",
  },
  {
    title: "Claude Browse",
    era: "delta",
    one: "Open-source Claude Code plugin. A Sonnet sub-agent drives the browser so the main model reads a summary of twelve lines or fewer.",
    github: "https://github.com/SirCharan/claude-browse",
    tags: ["AI", "Tools"],
    status: "live",
    cover: "/images/work/claude-browse/cover.png",
    detail: "/work/claude-browse",
  },
  {
    title: "Calculator sites",
    era: "delta",
    one: "Eight free sites in English and Hindi, each with its own llms.txt: numerology, zodiac, kundli matching and home-loan calculators.",
    live: "https://findmyzodiac.com",
    liveLabel: "Find my zodiac",
    tags: ["Tools"],
    status: "live",
    cover: "/images/work/calculator-sites/cover.png",
  },
  {
    title: "Find My Zodiac",
    era: "delta",
    one: "Find your zodiac sign from your date of birth, with the dates of all 12 signs and compatibility between any two. Free. English and Hindi.",
    live: "https://findmyzodiac.com",
    liveLabel: "Visit",
    tags: ["Sites"],
    status: "live",
  },
  {
    title: "Solulu",
    era: "delta",
    one: "A free Lo Shu grid calculator: missing numbers, mulank, bhagyank and life path from a birth date, every sum shown. English and Hindi.",
    live: "https://getsolulu.com",
    liveLabel: "Visit",
    tags: ["Sites"],
    status: "live",
  },
  {
    title: "The Flames Game",
    era: "delta",
    one: "Type two names and watch the FLAMES game strike out shared letters and land on Friends, Lovers or Marriage. Free. English and Hindi.",
    live: "https://theflamesgame.com",
    liveLabel: "Visit",
    tags: ["Sites"],
    status: "live",
  },
  {
    title: "Lucky Vehicle Number",
    era: "delta",
    one: "Enter a number plate and your birth day to see if the vehicle number suits your mulank, every sum shown. Free. English and Hindi.",
    live: "https://luckyvehiclenumber.com",
    liveLabel: "Visit",
    tags: ["Sites"],
    status: "live",
  },
  {
    title: "Home Loans Calculator",
    era: "delta",
    one: "A free home loan calculator for India: EMI, total interest and prepayment savings, no login. English and Hindi.",
    live: "https://homeloanscalculator.in",
    liveLabel: "Visit",
    tags: ["Sites"],
    status: "live",
  },
  {
    title: "Homes Loan Calculator",
    era: "delta",
    one: "A free home loan EMI calculator for India with prepayment and rate-change effects and a yearly schedule. English and Hindi.",
    live: "https://homesloancalculator.in",
    liveLabel: "Visit",
    tags: ["Sites"],
    status: "live",
  },
  {
    title: "IPO Allotment Check",
    era: "delta",
    one: "Pick an IPO, enter your PAN and see whether you were allotted shares, not allotted or have no record. Free. English and Hindi.",
    live: "https://ipoallotmentcheck.com",
    liveLabel: "Visit",
    tags: ["Sites"],
    status: "live",
  },
  {
    title: "CryptoBacktest",
    era: "delta",
    one: "Backtested crypto strategies that run on your own Delta Exchange India account, paper mode by default. In progress and not public: the web app is built, the execution engine is not.",
    tags: ["Markets", "Tools"],
    status: "building",
  },
  {
    title: "Stocky AI",
    era: "timelock",
    one: "Claude-driven Zerodha trading: ₹16.57L profit (+110%), Sharpe 2.29, 73% win rate.",
    long: [
      "Fine-tuned Claude 3.5 Sonnet and built a custom MCP server connecting it to Zerodha to trade the Indian stock market.",
      "₹16.57L profit (+110% ROI) over ~9 months, Sharpe 2.29, 73% win rate, ₹15L capital.",
    ],
    live: "https://stockai-red.vercel.app/",
    latest:
      "https://www.linkedin.com/posts/charandeep-kapoor_150-in-8-months-i-gave-stocky-15l-in-june-activity-7427296096374308865-HdkN",
    latestLabel: "Latest update",
    verified:
      "https://web.sensibull.com/verified-pnl/imported-hare/longterm-pnl",
    tags: ["Markets", "AI"],
    status: "verified",
    cover: "/images/stocky/stocky-terminal.png",
    detail: "/markets",
  },
  {
    title: "Timelock",
    era: "timelock",
    one: "Oracle-less, liquidation-free DeFi perps: $7.3M volume, $2M TVL, 1k+ users.",
    live: "https://perps.timelock.trade/",
    liveLabel: "Perps",
    tags: ["Markets"],
    status: "live",
    cover: "/images/work/timelock/perps-terminal.jpg",
    detail: "/work/timelock",
  },
  {
    title: "Delta Support Audit",
    era: "delta",
    one: "RAG audit of Delta support articles that found 291 contradictions. 222 verified fixed.",
    live: "https://delta-support-audit.vercel.app/",
    liveLabel: "Live audit",
    tags: ["Delta", "AI"],
    status: "live",
    cover: "/images/work/delta-support-audit/cover.png",
    detail: "/work/delta-support-audit",
  },
  {
    title: "Second Brain",
    era: "delta",
    one: "Local-first memory for Claude Code · open source.",
    live: "/second-brain",
    liveLabel: "Live",
    github: "https://github.com/SirCharan/second-brain",
    tags: ["AI", "Tools"],
    status: "live",
    cover: "/images/work/second-brain/cover.png",
    detail: "/work/second-brain",
  },
  {
    title: "OpenWispr",
    era: "delta",
    one: "Say it. It's typed. Open-source dictation that never leaves your Mac: hold fn, speak, on-device Whisper pastes it at the cursor. v0.19 added browsable meeting transcripts.",
    live: "/openwispr",
    liveLabel: "Live",
    github: "https://github.com/SirCharan/openwispr",
    tags: ["AI", "Tools"],
    status: "live",
    cover: "/images/work/openwispr/cover.png",
    detail: "/work/openwispr",
  },
  {
    title: "Peek",
    era: "delta",
    one: "A free, MIT macOS notch overlay for Claude Code. A pup in the notch shows your sessions and lets you approve, deny and answer without switching windows. Official hooks only, no model calls.",
    live: "/peek",
    liveLabel: "Live",
    github: "https://github.com/SirCharan/peek",
    tags: ["AI", "Tools"],
    status: "live",
    cover: "/images/work/peek/cover.png",
  },
  {
    title: "Lakshay",
    era: "delta",
    one: "Intraday AI signals for NSE F&O: 5-min cycles, Dhan data, paper track record.",
    live: "https://lakshya-cyan.vercel.app/",
    liveLabel: "Live",
    github: "https://github.com/SirCharan/lakshay",
    tags: ["Markets", "AI"],
    status: "live",
    cover: "/images/work/lakshay/cover.png",
    detail: "/work/lakshay",
  },
  {
    title: "Andrea's World",
    era: "delta",
    one: "A hand-built interactive 3D web world: craft, motion, and play.",
    live: "https://andrea-world.vercel.app",
    liveLabel: "Enter",
    tags: ["Tools"],
    status: "live",
    cover: "/images/work/andrea-world/cover.png",
    detail: "/work/andrea-world",
  },
  {
    title: "SQL with Pookie",
    era: "delta",
    one: "A cozy SQL course disguised as a game about a bear. 24 chapters, 208 exercises.",
    live: "https://sqlwithpookie.vercel.app",
    liveLabel: "Play it",
    tags: ["Tools", "AI"],
    status: "live",
    cover: "/images/work/sqlwithpookie/cover.webp",
    detail: "/work/sqlwithpookie",
  },
  {
    title: "Voice-Powered Zerodha Trading",
    era: "timelock",
    one: "Hands-free stock trades and backtests on Zerodha via MCP.",
    long: [
      "Voice-powered trading automation using Model Context Protocol to execute hands-free stock trades and backtests on Zerodha.",
    ],
    github: "https://github.com/SirCharan/Zerodha-MCP-Tradin",
    live:
      "https://www.linkedin.com/posts/charandeep-kapoor_itc-claude-zerodha-activity-7330161190741987329-Ge1d",
    liveLabel: "Demo",
    tags: ["Markets", "AI"],
    status: "archived",
  },
  {
    title: "Option Premium Calculator",
    one: "Live prices and real-time IV for options portfolio management.",
    github: "https://github.com/SirCharan/option-bloom-calculator",
    live: "https://option-premium-calculator.vercel.app/",
    tags: ["Tools"],
    status: "live",
  },
  {
    title: "Voice-Activated Delta Trading Bot",
    era: "timelock",
    one: "Voice-activated crypto trading via Claude MCP + Delta Exchange API.",
    long: [
      'Voice-activated trading via Claude\'s MCP server + Delta Exchange API. "Buy 1000 rupees of Ethereum" then executed in under an hour of build time.',
    ],
    github: "https://github.com/SirCharan/Delta",
    live:
      "https://www.linkedin.com/posts/charandeep-kapoor_crypto-claude-vibecoding-activity-7334621565780721664-SDqO",
    liveLabel: "Demo",
    tags: ["Delta", "AI"],
    status: "archived",
  },
  {
    title: "Market Matters with CK",
    one: "ChatGPT wrapper for daily stock market updates and insights.",
    live: "https://chatgpt.com/share/684fbf8b-196c-800f-a41f-9502a50cc8a9",
    tags: ["Markets", "AI"],
    status: "archived",
  },
];

export const RESEARCH = [
  {
    title: "Options Pricing, Timelock Protocol",
    venue: "Protocol Docs",
    one:
      "Oracle-less option pricing: Black-Scholes adapted for crypto, implied volatility from Uniswap data, theta approximated via Dirac distributions.",
    href: "https://docs.timelock.trade/docs/protocol/mechanism/pricing",
  },
];

export const ACADEMICS = [
  { title: "B.Tech, IIT Kanpur", detail: "2018 – 2022" },
  { title: "JEE Advanced 2018", detail: "AIR 638 (99.96%ile)" },
  { title: "JEE Main 2018", detail: "AIR 272 (99.98%ile)" },
  { title: "CAT 2023", detail: "99.85%ile" },
  { title: "National Maths Olympiad", detail: "AIR 3" },
];

export const CERTIFICATIONS = [
  { title: "NTSE, KVPY Scholar", detail: "" },
  { title: "NISM Series VA", detail: "Mutual Fund Distributor" },
  { title: "NISM Series VIII", detail: "Equity Derivatives" },
  { title: "NISM Series XV", detail: "Research Analyst" },
];

// ── Case studies ─────────────────────────────────────────────────────────────
// Long-form project pages at /work/<slug>. `accent` selects the section
// visualization (see Viz3D). Content sourced from the live systems + docs.
export interface CaseStudyMetric {
  value: string;
  label: string;
  tone?: "pos" | "accent" | "neutral";
}
export interface CaseStudySection {
  heading: string;
  body: string[]; // paragraphs (may contain inline HTML links)
}
export interface CaseStudyLink {
  label: string;
  href: string;
}
export interface CaseStudy {
  slug: string;
  title: string;
  kicker: string;
  tagline: string;
  role: string;
  period: string;
  stack: string[];
  metrics: CaseStudyMetric[];
  sections: CaseStudySection[];
  links: CaseStudyLink[];
  /** Screenshots under /public/images/work/<slug>/, captured in Phase 4. */
  shots?: { src: string; alt: string }[];
  /** When no shots yet, render a captioned "live deployment" figure linking out. */
  shotsPending?: boolean;
  /** Section-accent visualization key handled by Viz3D. */
  accent?: "fractal" | "spiral" | "orbits" | "none";
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "drishti",
    title: "Drishti",
    kicker: "Creator · Live AI Trading Signals",
    tagline: "Live LLM signals · 15-min cycle · 8 markets · real capital.",
    role: "Creator, sole builder & operator",
    period: "Apr 2026 – Present",
    stack: [
      "Claude Opus 4.8",
      "Reasoning-first tool-calling",
      "Python",
      "systemd on VM",
      "Cloudflare R2",
      "Next.js / Vercel",
      "Delta Exchange API",
    ],
    metrics: [
      { value: "~64%", label: "Win rate (closed set)", tone: "pos" },
      { value: "8", label: "Perp markets", tone: "accent" },
      { value: "15 min", label: "Decision cycle", tone: "neutral" },
      { value: "99", label: "PageSpeed (landing)", tone: "accent" },
    ],
    sections: [
      {
        heading: "The idea",
        body: [
          "Drishti asks a frontier LLM one disciplined question every cycle: given everything the market is showing right now, is there an edge, and if so, where are entry, stop and target? The model reasons first, then emits a structured decision the system can act on.",
          "It runs a 15-minute, regime-aware cycle across 8 Delta crypto perpetual markets, with 30+ engineered features per asset (CVD, IV term structure, basis, global long/short, OI by exchange, Coinbase premium and more).",
        ],
      },
      {
        heading: "From signal to real orders",
        body: [
          "A live executor turns accepted signals into real, risk-managed orders on Delta India, reduce-only stop-loss and take-profit brackets, fixed sizing, a guardian process, and hard kill-switches.",
          "The publisher runs as a systemd service on a VM, writes snapshots to Cloudflare R2, and a Vercel front-end renders signals, the equity curve and closed-trade stats continuously.",
        ],
      },
      {
        heading: "Public ledger and Android app",
        body: [
          "Every signal is published to a never-deleted ledger at drishtisignals.in. As of November 2026 it shows about a 60% win rate over 2,500+ decisive signals, all-time, taken from the site's live stats API. There is also an Android app on Google Play.",
        ],
      },
      {
        heading: "What it demonstrates",
        body: [
          "Prompt and context engineering under real money, cost-aware model routing, and an operational loop that has to be right every 15 minutes, not just in a notebook.",
        ],
      },
    ],
    links: [
      { label: "Live dashboard", href: "https://drishti-beryl.vercel.app" },
      { label: "App + APK", href: "https://drishti-signals.vercel.app" },
      { label: "Signal ledger", href: "https://www.drishtisignals.in" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=in.drishtisignals.app" },
      { label: "How it works", href: "https://drishti-explainer.vercel.app" },
      { label: "Research", href: "https://drishti-research.vercel.app" },
    ],
    shots: [
      { src: "/images/work/drishti/feed.png", alt: "Drishti live signal feed, direction, entry, stop, target per market" },
      { src: "/images/work/drishti/howitworks.png", alt: "How Drishti works, the 15-minute decision-to-execution cycle" },
    ],
    accent: "orbits",
  },
  {
    slug: "claude-browse",
    title: "Claude Browse",
    kicker: "Creator · Open-source Claude Code plugin",
    tagline: "Browsing from Claude Code that keeps the page out of the expensive context.",
    role: "Creator and sole maintainer",
    period: "2026 – Present",
    stack: [
      "Claude Code plugin",
      "Claude Sonnet sub-agent",
      "agent-browser",
      "browser-harness",
      "Chrome DevTools Protocol",
      "Python",
      "MIT licence",
    ],
    metrics: [
      { value: "2", label: "Engines, one router", tone: "accent" },
      { value: "MIT", label: "Licence", tone: "neutral" },
      { value: "12 lines", label: "Max summary to the main model", tone: "accent" },
    ],
    sections: [
      {
        heading: "The problem",
        body: [
          "A browser tool call returns a page. A page is thousands of tokens of markup, tree nodes and text, and the model that asked for it is usually the most expensive one in the session. Every click adds another page to the context, and the context is what you pay for on every later turn.",
          "Browser sessions also pile up. Daemons started for one task outlive it, nobody remembers which session owns which, and an old daemon keeps running a binary that the CLI has since replaced.",
        ],
      },
      {
        heading: "The split",
        body: [
          "The main model never touches the page. It hands the task to a Sonnet sub-agent, the sub-agent does the clicking and reading, and what comes back is a summary of at most twelve lines.",
          "Page noise stays on the sub-agent side of that boundary. It is thrown away when the sub-agent finishes, so the main context only grows by the summary.",
        ],
      },
      {
        heading: "One router, two engines",
        body: [
          "Vercel's agent-browser is the fast path: an isolated daemon that returns accessibility-tree snapshots with @e references, so the agent can act on elements by ref instead of guessing selectors.",
          "browser-use's browser-harness is the other path. It drives your real, logged-in Chrome over CDP, which matters when the site needs your session or blocks fresh profiles. The router picks between them per task.",
        ],
      },
      {
        heading: "The session ledger",
        body: [
          "The ledger records which browser session belongs to which task, who owns it, which engine it runs on, which domains it may visit, and when it was last used. browse ls prints it.",
          "A reaper works from the same records. It closes idle daemons, deletes orphan state files, and flags any daemon still running an older binary than the CLI.",
        ],
      },
      {
        heading: "Install",
        body: [
          "Two commands: claude plugin marketplace add SirCharan/claude-browse, then claude plugin install claude-browse. The source is on GitHub under the MIT licence.",
        ],
      },
      {
        heading: "What I'd do next",
        body: [
          "Measure it. The premise is that keeping pages out of the main context saves tokens, and I have not yet published a measured number, so this page makes no such claim.",
          "After that, structured output from browser-harness, which today has no allowlist enforcement, and screenshots of the real tool on this page.",
        ],
      },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/SirCharan/claude-browse" },
      { label: "Landing page", href: "https://charandeepkapoor.com/claude-browse" },
    ],
    shotsPending: true,
    accent: "none",
  },
  {
    slug: "timelock",
    title: "Timelock Trade",
    kicker: "Founder · Oracle-less DeFi Derivatives",
    tagline: "Oracle-less DeFi perps · $7.3M vol · 1k+ users.",
    role: "Founder, led a team of 6 (tech, product, design, BD, marketing)",
    period: "Apr 2025 – Apr 2026",
    stack: [
      "Monad testnet",
      "Solidity",
      "Oracle-less pricing",
      "Black-Scholes (adapted)",
      "Uniswap-derived IV",
      "Next.js",
    ],
    metrics: [
      { value: "$7.3M", label: "Trading volume", tone: "pos" },
      { value: "$2M", label: "TVL", tone: "accent" },
      { value: "1,000+", label: "Active users", tone: "accent" },
      { value: "6", label: "Team led", tone: "neutral" },
    ],
    sections: [
      {
        heading: "The thesis",
        body: [
          "On-chain derivatives break in two places: they depend on price oracles that can be manipulated, and they liquidate users at the worst possible moment. Timelock removed both.",
          "\"Protected Perps\" let traders only realize profit; the downside is borne by liquidity providers who are paid a premium for it, a structurally different risk transfer than a standard perp.",
        ],
      },
      {
        heading: "The hard part: pricing without an oracle",
        body: [
          "Options were priced with a Black-Scholes model adapted for crypto, implied volatility derived from Uniswap pool data, and theta approximated via Dirac distributions, so the protocol could quote fair prices without trusting an external feed.",
          "The product spanned perps, options, prediction markets and binary options.",
        ],
      },
      {
        heading: "As a founder",
        body: [
          "I raised the idea, built the team of six across tech, product, design, BD and marketing, and drove it to $7.3M volume, $2M TVL and 1,000+ users on Monad testnet.",
        ],
      },
    ],
    links: [
      { label: "Perps", href: "https://perps.timelock.trade/" },
      { label: "Swap", href: "https://swap.timelock.trade/" },
      { label: "Docs", href: "https://docs.timelock.trade/docs" },
      {
        label: "Pricing mechanism",
        href: "https://docs.timelock.trade/docs/protocol/mechanism/pricing",
      },
    ],
    shots: [
      { src: "/images/work/timelock/perps-terminal.jpg", alt: "Timelock Protected Perps trading terminal on Monad testnet" },
      { src: "/images/work/timelock/protected-perps.jpg", alt: "Timelock Protected Perps, payoff structure: traders only profit, LPs earn premium for the downside" },
    ],
    accent: "spiral",
  },
  {
    slug: "delta-support-audit",
    title: "Delta Support Audit",
    kicker: "Builder · RAG Quality System",
    tagline: "Found 291 contradictions between support articles and the docs. 222 are fixed.",
    role: "Builder & triager",
    period: "2026",
    stack: [
      "Next.js 15 / TypeScript",
      "OpenRouter → Claude Sonnet",
      "Upstash Redis + Vector",
      "BGE-large-en-v1.5 embeddings",
      "RAG",
      "Slack + Notion",
      "Vercel Cron",
    ],
    metrics: [
      { value: "217", label: "Articles audited", tone: "accent" },
      { value: "291", label: "Drift findings", tone: "neutral" },
      { value: "222", label: "Verified fixed", tone: "pos" },
      { value: "$5.36", label: "Cost / full sweep", tone: "neutral" },
    ],
    sections: [
      {
        heading: "The problem",
        body: [
          "Support content drifts. Articles fall out of step with the guides and developer docs that are the real source of truth, and nobody notices until a customer acts on the wrong number.",
          "One live article told users their NEFT deposits would be rejected and refunded. The official guide described NEFT as supported, with a 30-minute ETA. Both were published at the same time.",
        ],
      },
      {
        heading: "What it caught",
        body: [
          "217 published articles, audited against the canonical India guide and the developer docs. 291 findings: 35 P0, 62 coverage gaps, 190 spelling and grammar, 4 conflicts.",
          "222 are now verified fixed, 76% of all drift. Every resolved finding gets an automated re-check that confirms the original quote no longer appears in the live article.",
          "One article had shipped with its own authoring instruction still in the body: “Write a proper article on it. Dont make it too long.”",
        ],
      },
      {
        heading: "How it works",
        body: [
          "Each article is embedded into a vector store and compared against the docs. RAG detectors classify it for contradictions, coverage gaps and conflicts. P0 issues page a Slack channel. The full triage sheet lands in Notion and Google Sheets, where a human sets the verdict.",
          "A full sweep costs $5.36 and takes 11 minutes. It ran daily at 04:00 IST through the Phase 1 push. The schedule is paused now that the backlog is cleared, and the dashboard serves the completed report.",
        ],
      },
    ],
    links: [
      { label: "Live audit", href: "https://delta-support-audit.vercel.app/" },
    ],
    shots: [
      {
        src: "/images/work/delta-support-audit/cover.png",
        alt: "Delta Support Audit report: 217 articles audited, 291 drift findings, 222 verified fixed",
      },
    ],
    accent: "fractal",
  },
  {
    slug: "andrea-world",
    title: "Andrea's World",
    kicker: "Creator · Interactive 3D Web",
    tagline:
      "A playful, hand-built interactive 3D world on the web, craft, motion, and play.",
    role: "Designer & Developer",
    period: "2026",
    stack: ["Next.js", "SVG / CSS 3D", "Motion", "Vercel"],
    metrics: [
      { value: "3D", label: "Interactive world", tone: "accent" },
      { value: "Web", label: "No install", tone: "neutral" },
      { value: "Live", label: "Shipped", tone: "pos" },
    ],
    sections: [
      {
        heading: "What it is",
        body: [
          "A small, joyful corner of the web, an explorable interactive world built for delight rather than data. It's the counterweight to the trading systems: proof that the same person who ships autonomous executors also cares about craft, motion and play.",
        ],
      },
    ],
    links: [{ label: "Enter the world", href: "https://andrea-world.vercel.app" }],
    shots: [
      {
        src: "/images/work/andrea-world/cover.png",
        alt: "Andrea's World, interactive 3D island with character, landmarks, and Linkin Park stage",
      },
    ],
    accent: "none",
  },
  {
    slug: "sqlwithpookie",
    title: "SQL with Pookie",
    kicker: "Creator · Learning Game",
    tagline: "A cozy SQL course disguised as a game about a bear. 24 chapters, 208 exercises.",
    role: "Designer & Developer",
    period: "2026",
    stack: [
      "Next.js 15 / React 19",
      "Tailwind v4",
      "TypeScript",
      "PWA / service worker",
      "localStorage",
    ],
    metrics: [
      { value: "24", label: "Chapters", tone: "accent" },
      { value: "208", label: "Exercises", tone: "neutral" },
      { value: "0", label: "Accounts needed", tone: "pos" },
      { value: "100", label: "Lighthouse a11y", tone: "neutral" },
    ],
    sections: [
      {
        heading: "What it is",
        body: [
          "SQL tutorials read like reference manuals. This one is a game about a bear who runs an ice cream shop, and you learn to query his order notebook.",
          "It started as a gift. I wrote it as a native iOS app first, then hit a wall I could not code my way through: no signing setup, no App Store. So I rebuilt it as a web app that installs to the home screen and works offline. A year of trading systems, and the thing that beat me was a provisioning profile.",
        ],
      },
      {
        heading: "How it teaches",
        body: [
          "24 chapters, 208 exercises, four drill types: pick the keyword, predict the output, assemble the query from tiles, and solve a scenario. Every chapter carries a story, so JOIN is two notebooks about the same customers rather than a Venn diagram.",
          "No account, no email, no install. Progress lives in localStorage, which means it also vanishes if you clear your browser. That is the trade for asking nothing of you.",
        ],
      },
      {
        heading: "What it does not do",
        body: [
          "It does not run a live SQL engine. You read, predict and assemble queries; you never point one at a real database. That is the honest limit of the format, and it is the next thing to fix.",
        ],
      },
    ],
    links: [{ label: "Play it", href: "https://sqlwithpookie.vercel.app" }],
    shots: [
      {
        src: "/images/work/sqlwithpookie/cover.webp",
        alt: "SQL with Pookie: intro screen, home screen with streak and XP, and a multiple-choice SQL exercise",
      },
    ],
    accent: "none",
  },
  {
    slug: "second-brain",
    title: "Second Brain",
    kicker: "Creator · Local-first memory for Claude Code",
    tagline: "The chat ends. The memory stays.",
    role: "Creator, sole builder, open source",
    period: "Jul 2026 – Present",
    stack: [
      "Claude Code plugin",
      "Model Context Protocol",
      "Markdown vault (Obsidian-compatible)",
      "Node.js / TypeScript",
      "Next.js / Vercel",
    ],
    metrics: [
      { value: "100%", label: "Local first", tone: "accent" },
      { value: "Markdown", label: "On your disk", tone: "neutral" },
      { value: "MCP", label: "Recall + capture", tone: "accent" },
      { value: "Apache-2.0", label: "Open source", tone: "neutral" },
    ],
    sections: [
      {
        heading: "The problem",
        body: [
          "Every AI session starts from zero. You explain the same context, the model solves it, then the window closes and the reasoning is gone. Switch models or clear the chat and the memory walks away with it.",
        ],
      },
      {
        heading: "How it works",
        body: [
          "Second Brain captures every Claude Code session into Markdown on your own machine, in an Obsidian-compatible vault. It recalls the relevant notes back into new prompts, and snapshots state before the context is compacted so nothing is lost.",
          "It installs as a Claude Code plugin (or a one-line install.sh) and runs entirely on your disk. No cloud, no lock-in.",
        ],
      },
      {
        heading: "Why it matters",
        body: [
          "Memory becomes an asset you own, not a session you rent. The longer you work, the more the vault compounds, and it moves with you across every model and machine.",
        ],
      },
    ],
    links: [
      { label: "Live", href: "https://charandeepkapoor.com/second-brain" },
      { label: "GitHub", href: "https://github.com/SirCharan/second-brain" },
    ],
    shots: [
      { src: "/images/work/second-brain/hero.png", alt: "Second Brain landing: the chat ends, the memory stays, with a live knowledge-graph" },
    ],
    accent: "fractal",
  },
  {
    slug: "openwispr",
    title: "OpenWispr",
    kicker: "Creator · On-device dictation for macOS",
    tagline: "Say it. It's typed.",
    role: "Creator, sole builder, open source",
    period: "2026 – Present",
    stack: [
      "WhisperKit",
      "Apple Neural Engine",
      "macOS",
      "Next.js / Vercel",
    ],
    metrics: [
      { value: "MIT", label: "Licence", tone: "neutral" },
      { value: "macOS", label: "Platform", tone: "accent" },
      { value: "Open source", label: "Free to use", tone: "neutral" },
      { value: "On-device", label: "No cloud", tone: "accent" },
    ],
    sections: [
      {
        heading: "What it does",
        body: [
          "OpenWispr is dictation that never leaves your Mac. Hold fn, speak, then release. The text is pasted at the cursor in any app.",
        ],
      },
      {
        heading: "How it works",
        body: [
          "On-device Whisper runs through WhisperKit on the Apple Neural Engine. It transcribes locally and cleans your words before it pastes them.",
          "There is no cloud and no subscription. Your audio stays on the machine.",
        ],
      },
    ],
    links: [
      { label: "Live", href: "https://charandeepkapoor.com/openwispr" },
      { label: "GitHub", href: "https://github.com/SirCharan/openwispr" },
    ],
    shots: [
      { src: "/images/work/openwispr/cover.png", alt: "OpenWispr: open-source dictation that never leaves your Mac" },
    ],
    accent: "none",
  },
  {
    slug: "lakshay",
    title: "Lakshay",
    kicker: "Creator · Intraday AI Signals for NSE F&O",
    tagline: "5-min AI signals for Indian futures, on a paper track record.",
    role: "Creator, sole builder & operator",
    period: "Jun 2026 – Present",
    stack: [
      "Claude via OpenRouter",
      "Dhan market data",
      "Python / systemd on VM",
      "ORB / VWAP / supertrend + options",
      "Kite (live-gated executor)",
      "Next.js / Vercel",
    ],
    metrics: [
      { value: "8", label: "NSE instruments", tone: "accent" },
      { value: "5 min", label: "Decision cycle", tone: "neutral" },
      { value: "09:15", label: "To 15:30 IST session", tone: "neutral" },
      { value: "Paper", label: "Track record mode", tone: "accent" },
    ],
    sections: [
      {
        heading: "What it is",
        body: [
          "Lakshay is the NSE sibling of Drishti: an intraday AI signal system for Indian stock-market futures. It runs 5-minute, regime-aware cycles through the trading session from 09:15 to a ~15:15 square-off, across NIFTY, BANKNIFTY and front-month equity futures.",
        ],
      },
      {
        heading: "How it decides",
        body: [
          "Each cycle builds features from Dhan data (ORB, VWAP, supertrend, EMA stack, RSI regime, volume) plus an options layer (PCR, max pain, option-chain blocks) and India VIX. Claude reasons over the evidence, grades its own conviction, and emits at most one signal per instrument with entry, stop and target.",
        ],
      },
      {
        heading: "Paper first, live-gated",
        body: [
          "The public dashboard shows a paper track record. Real orders are double-gated behind an explicit flag, so the system proves itself on paper before a rupee is at risk. A conservative risk gate (reward-to-risk floor, level-aware sides) filters every signal.",
        ],
      },
    ],
    links: [
      { label: "Live dashboard", href: "https://lakshya-cyan.vercel.app/" },
      { label: "GitHub", href: "https://github.com/SirCharan/lakshay" },
    ],
    shots: [
      { src: "/images/work/lakshay/cover.png", alt: "Lakshay dashboard: NSE F&O 5-min AI signals, win rate, per-asset performance and signals log" },
    ],
    accent: "orbits",
  },
];
