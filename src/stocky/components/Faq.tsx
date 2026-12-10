import { PLANS } from "../config";

const list = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

const running = PLANS.filter((p) => p.deliveringToday).map((p) => p.name);
const later = PLANS.filter((p) => !p.deliveringToday).map((p) => p.name.toLowerCase());

const ITEMS: { q: string; a: string }[] = [
  {
    q: "Do calls come with a stop loss or a target?",
    a: "No. A call says what I did: the instrument, buy or sell, the price and the time. You set your own risk.",
  },
  {
    q: "How soon after my trade does a call arrive?",
    a: "Once my order fills, usually within a minute. The price can move in that time.",
  },
  ...(later.length
    ? [
        {
          q: "Why do some strategies say they start later?",
          a: `I only send trades I place on my own account. ${running.length ? `${list(running)} runs there today. ` : ""}Calls for ${list(later)} start when I run them too.`,
        },
      ]
    : []),
  {
    q: "Can I lose more than I put in?",
    a: "Yes, with option selling. A sold option can lose far more than the premium collected. Bought options can go to zero, and stocks can fall.",
  },
  {
    q: "Will I make the returns shown here?",
    a: "No. They are the strategies' published results at full size, before brokerage and slippage. Yours depend on your capital, fills and costs.",
  },
  {
    q: "Is this investment advice?",
    a: "No. Every member gets the same calls. They do not consider your situation.",
  },
  {
    q: "Can I cancel?",
    a: "Yes, anytime on Topmate. You keep access to the end of the month you paid for. There are no refunds.",
  },
];

export default function Faq() {
  return (
    <div className="sx-faq">
      {ITEMS.map((it) => (
        <details key={it.q} className="sx-faq-item">
          <summary>
            <span>{it.q}</span>
            <svg className="sx-faq-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M3 6 L8 11 L13 6" />
            </svg>
          </summary>
          <p>{it.a}</p>
        </details>
      ))}
    </div>
  );
}
