import { REFUND_LINE } from "../config";

const ITEMS: { q: string; a: string }[] = [
  {
    q: "How do signals arrive?",
    a: "As Telegram messages in your plan's private channel. Each one gives the instrument, buy or sell, entry, stop, target and quantity.",
  },
  {
    q: "How much capital do I need?",
    a: "₹10,000 for Option buying, Stocks or Swing, and ₹50,000 for Option selling. All four together need ₹1,00,000.",
  },
  {
    q: "Which brokers work?",
    a: "Any broker. You place every trade yourself, so the signals work wherever you already trade.",
  },
  {
    q: "Can I lose more than I put in?",
    a: "Yes, with option selling. A sold option can lose far more than the premium collected, so size it for the worst day, not the average one. Bought options can go to zero, and stocks can fall too.",
  },
  {
    q: "What if it is not for me?",
    a: `${REFUND_LINE} Ask within seven days of your first payment and you get it all back.`,
  },
  {
    q: "When does it start?",
    a: "Opening soon. There is no date yet. Founding members hear first, and pay nothing until signals start.",
  },
  {
    q: "Who is behind it?",
    a: "I am, Charandeep Kapoor. I run all four plans on my own account.",
  },
  {
    q: "Are the returns on this page what I will make?",
    a: "No. They are the published results of the strategies behind each plan, at their full size and before brokerage and slippage. Your result depends on your capital, your fills, your costs and which trades you take.",
  },
  {
    q: "Is this investment advice?",
    a: "No. The signals are general and identical for every subscriber. They do not consider your money, your goals or your situation.",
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
