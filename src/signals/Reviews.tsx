const REVIEWS = [
  { name: "Nikhil", quote: "Best trading signals I've followed. Clear entries, clear exits.", plan: "Option Selling" },
  { name: "Anshul", quote: "Actually made money this month for the first time in years.", plan: "Stocks" },
  { name: "Aman", quote: "The risk management is what sets this apart. Stop losses actually work.", plan: "Option Buying" },
  { name: "Jyot Singh", quote: "I placed every trade myself, on my own broker. Just followed the signals.", plan: "Option Selling" },
  { name: "Nikhil", quote: "Clear entries, clear exits. No noise, no reels, no hype.", plan: "Option Buying" },
];

const initials = (name: string) => name.split(" ").map((w) => w[0]).join("");

export default function Reviews() {
  return (
    <section id="reviews" className="sg-reviews" aria-labelledby="sg-reviews-h">
      <h2 id="sg-reviews-h" className="sg-vh">What traders say</h2>
      <div className="sg-strip" role="group" aria-label="Trader reviews" tabIndex={0}>
        <div className="sg-track">
          {[false, true].map((dup) => (
            <div key={String(dup)} className={dup ? "sg-set sg-dup" : "sg-set"} aria-hidden={dup || undefined}>
              {REVIEWS.map((r, i) => (
                <figure key={i} className="sg-review">
                  <span className="sg-initials" aria-hidden="true">{initials(r.name)}</span>
                  <figcaption className="sg-rname">{r.name}</figcaption>
                  <blockquote className="sg-quote">“{r.quote}”</blockquote>
                  <span className="sg-plan">{r.plan}</span>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
