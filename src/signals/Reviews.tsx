"use client";

import { useEffect, useRef } from "react";

const REVIEWS: { name: string; quote: string; plan: string; photo?: string; role?: string }[] = [
  { name: "Nikhil", quote: "Best trading signals I've followed. Clear entries, clear exits.", plan: "Option Selling", photo: "nikhil-hsbc", role: "Sr Analyst, HSBC" },
  { name: "Anshul", quote: "Actually made money this month for the first time in years.", plan: "Stocks" },
  { name: "Aman", quote: "The risk management is what sets this apart. Stop losses actually work.", plan: "Option Buying", photo: "aman", role: "Business Analyst, Accenture" },
  { name: "Jyot Singh", quote: "I placed every trade myself, on my own broker. Just followed the signals.", plan: "Option Selling", photo: "jyot-singh", role: "Analyst, Goldman Sachs" },
  { name: "Nikhil", quote: "Clear entries, clear exits. No noise, no reels, no hype.", plan: "Option Buying", photo: "nikhil-google", role: "AVP, Google" },
];

const initials = (name: string) => name.split(" ").map((w) => w[0]).join("");

type Review = (typeof REVIEWS)[number];

function Card({ r }: { r: Review }) {
  return (
    <li className="sg-review">
      <figure className="sg-rcard">
        <blockquote className="sg-quote">“{r.quote}”</blockquote>
        <figcaption className="sg-rfoot">
          {r.photo ? (
            <img className="sg-rphoto" src={`/images/signals/reviews/${r.photo}.webp`} width={36} height={36} loading="lazy" alt="" />
          ) : (
            <span className="sg-initials" aria-hidden="true">{initials(r.name)}</span>
          )}
          <span className="sg-who">
            <span className="sg-rname">{r.name}</span>
            {r.role && <span className="sg-role" title={r.role}>{r.role}</span>}
          </span>
          <span className="sg-plan">{r.plan}</span>
        </figcaption>
      </figure>
    </li>
  );
}

const SPEED = 26; // px a second
const PHONE = "(max-width: 599px)";

/** Phones: drive a scrollable strip sideways forever (dir 1 left, -1 right). Hands off while touched, resumes after. Two identical sets make the wrap seamless. */
function autoScroll(el: HTMLElement, dir: 1 | -1) {
  const mq = window.matchMedia(PHONE);
  let pos = -1, last = 0, held = false, seen = true, raf = 0, timer = 0;
  const tick = (t: number) => {
    raf = requestAnimationFrame(tick);
    const dt = last ? Math.min(t - last, 50) : 0;
    last = t;
    if (!mq.matches || held || !seen || document.hidden) { pos = -1; return; }
    const w = (el.querySelector(".sg-set") as HTMLElement | null)?.offsetWidth ?? 0;
    if (!w) return;
    if (pos < 0) pos = el.scrollLeft || (dir < 0 ? w : 0);
    pos += (dir * SPEED * dt) / 1000;
    if (pos >= w) pos -= w;
    if (pos <= 0) pos += w;
    el.scrollLeft = pos;
  };
  const hold = () => { held = true; clearTimeout(timer); };
  const release = () => { clearTimeout(timer); timer = window.setTimeout(() => { held = false; pos = -1; }, 2500); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
  io.observe(el);
  const on: [string, () => void][] = [["pointerdown", hold], ["touchstart", hold], ["focusin", hold], ["pointerup", release], ["pointercancel", release], ["touchend", release], ["focusout", release]];
  on.forEach(([k, f]) => el.addEventListener(k, f, { passive: true }));
  raf = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(raf); clearTimeout(timer); io.disconnect(); on.forEach(([k, f]) => el.removeEventListener(k, f)); };
}

// The second phone row starts two cards in, so the rows never line up the same review.
const ROW_B = [...REVIEWS.slice(2), ...REVIEWS.slice(0, 2)];

export default function Reviews() {
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stops = [autoScroll(a.current!, 1), autoScroll(b.current!, -1)];
    return () => stops.forEach((s) => s());
  }, []);

  return (
    <section id="reviews" className="sg-reviews" aria-labelledby="sg-reviews-h">
      <h2 id="sg-reviews-h" className="sg-h2 sg-reviews-h">What do traders say?</h2>
      <div ref={a} className="sg-strip" role="group" aria-label="Trader reviews" tabIndex={0}>
        <div className="sg-track">
          {[false, true].map((dup) => (
            <ul key={String(dup)} role="list" className={dup ? "sg-set sg-dup" : "sg-set"} aria-hidden={dup || undefined}>
              {REVIEWS.map((r, i) => <Card key={i} r={r} />)}
            </ul>
          ))}
        </div>
      </div>
      {/* phones only: a second row running the other way, so two cards are always readable. A visual repeat, hidden from assistive tech. */}
      <div ref={b} className="sg-strip sg-strip-b" aria-hidden="true">
        <div className="sg-track">
          {[false, true].map((dup) => (
            <ul key={String(dup)} role="list" className={dup ? "sg-set sg-dup" : "sg-set"} aria-hidden="true">
              {ROW_B.map((r, i) => <Card key={i} r={r} />)}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
