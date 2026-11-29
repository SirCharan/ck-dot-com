import type { ReplayScript } from "../types";

/**
 * The session that is building this landing page, in order. Condensed from the
 * real events. The domain, registrar and prices are left out on purpose.
 */
export const thisPage: ReplayScript = [
  { kind: "prompt", text: "my site is down. can you check?", duration: 1600 },
  { kind: "thinking", text: "Down could be the host, the code, or DNS. Check from the outside in.", duration: 1300 },
  { kind: "tool", label: "Bash", text: "dig +short A <domain>   # and NS", duration: 700 },
  { kind: "output", text: "(no answer)\nstatus: NXDOMAIN", duration: 1050 },
  { kind: "tool", label: "Bash", text: "host: inspect latest production deployment", duration: 700 },
  { kind: "output", text: "state: READY\nlatest production deployment is healthy", duration: 1150 },
  { kind: "thinking", text: "Host is fine, name does not exist. A live domain does not return NXDOMAIN. Check the registry status.", duration: 1600 },
  { kind: "tool", label: "Bash", text: "whois <domain> | grep -i status", duration: 700 },
  { kind: "output", text: "Status: clientHold\nStatus: expired (renewal not completed)", duration: 1150 },
  { kind: "result", text: "The site is healthy. The domain is on a registrar hold after expiry, so DNS returns nothing. Renewing it at the registrar clears the hold.", duration: 2300 },
  { kind: "prompt", text: "renewed. check again?", duration: 1250 },
  { kind: "tool", label: "Bash", text: "dig +short A <domain> && curl -sI https://<domain>", duration: 700 },
  { kind: "output", text: "resolves: yes\nHTTP/2 200", duration: 950 },
  { kind: "result", text: "Back. The name resolves and the site returns 200.", duration: 1400 },
  { kind: "prompt", text: "now redesign it in the spirit of this reference site. light, calm, editorial.", duration: 2450 },
  { kind: "thinking", text: "Big change with real taste calls in it. Lock the decisions first, then build.", duration: 1300 },
  { kind: "tool", label: "AskUserQuestion", text: "round 1 of 3: palette, type, motion", duration: 800 },
  { kind: "output", text: "Light paper, not dark.\nOne accent: vermilion.\nSerif display type, mono for the log.", duration: 1500 },
  { kind: "tool", label: "AskUserQuestion", text: "round 2 of 3: the hero and the scroll", duration: 800 },
  { kind: "output", text: "Generative backdrop behind the page.\nThree scroll scenes.\nReplay of a real agent session as proof.", duration: 1500 },
  { kind: "tool", label: "Agent", text: "research: study the reference site", duration: 700 },
  { kind: "tool", label: "Agent", text: "research: read the current code and tests", duration: 700 },
  { kind: "output", text: "Both agents running in parallel.\nReference: type scale, scroll pacing, one accent.\nCode: Next.js 15, Tailwind 3.4, 75 tests.", duration: 1750 },
  { kind: "tool", label: "Bash", text: "git worktree add ../paper-landing -b feat/paper-landing", duration: 800 },
  { kind: "diff", label: "app/lab/paper/page.tsx", text: "+ // prototype route, review stages for each scene\n+ <section id=\"replay-1\" />\n+ <section id=\"replay-2\" />", duration: 1600 },
  { kind: "tool", label: "Bash", text: "npx tsc --noEmit && npm test", duration: 800 },
  { kind: "output", text: "tsc: 0 errors\nTests  75 passed (75)", duration: 1250 },
  { kind: "tool", label: "Agent", text: "builder: backdrop 1, 2 and 3 (three parallel agents)", duration: 800 },
  { kind: "tool", label: "Agent", text: "builder: AgentReplay, the component you are watching", duration: 800 },
  { kind: "result", text: "Four builders working in parallel, each on its own files. Next: review the stages on the prototype route.", duration: 2300 },
];

export default thisPage;
