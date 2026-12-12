const REVIEWS: { name: string; quote: string; plan: string; photo?: string; role?: string }[] = [
  { name: "Nikhil", quote: "Best trading signals I've followed. Clear entries, clear exits.", plan: "Option Selling", photo: "nikhil-hsbc", role: "Sr Analyst, HSBC" },
  { name: "Anshul", quote: "Actually made money this month for the first time in years.", plan: "Stocks" },
  { name: "Aman", quote: "The risk management is what sets this apart. Stop losses actually work.", plan: "Option Buying", photo: "aman", role: "Business Analyst, Accenture" },
  { name: "Jyot Singh", quote: "I placed every trade myself, on my own broker. Just followed the signals.", plan: "Option Selling", photo: "jyot-singh", role: "Analyst, Goldman Sachs" },
  { name: "Nikhil", quote: "Clear entries, clear exits. No noise, no reels, no hype.", plan: "Option Buying", photo: "nikhil-google", role: "AVP, Google" },
];

const initials = (name: string) => name.split(" ").map((w) => w[0]).join("");

export default function Reviews() {
  return (
    <section id="reviews" className="sg-reviews" aria-labelledby="sg-reviews-h">
      <h2 id="sg-reviews-h" className="sg-h2 sg-reviews-h">What do traders say?</h2>
      <div className="sg-strip" role="group" aria-label="Trader reviews" tabIndex={0}>
        <div className="sg-track">
          {[false, true].map((dup) => (
            <ul key={String(dup)} role="list" className={dup ? "sg-set sg-dup" : "sg-set"} aria-hidden={dup || undefined}>
              {REVIEWS.map((r, i) => (
                <li key={i} className="sg-review">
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
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
