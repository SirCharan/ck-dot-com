export const FAQ_ITEMS: { q: string; a: string }[] = [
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
    a: "No. Every subscriber gets the same signals. They do not consider your situation.",
  },
  {
    q: "Can I get my money back?",
    a: "Yes, in full, within seven days of your first payment. After that, cancel anytime.",
  },
  {
    q: "When does it start?",
    a: "There is no date yet. Founding members hear first.",
  },
];

/** `items` defaults to the /stocky-signals list; /signals passes its own. */
export default function Faq({ items = FAQ_ITEMS }: { items?: { q: string; a: string }[] }) {
  return (
    <div className="sx-faq">
      {items.map((it) => (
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
