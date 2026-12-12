/** A section under a signals heading. Children sit in an `sx` wrapper, re-themed dark in signals.css, so stocky classes work inside. */
export default function Sec({ id, hid, title, sub, split, children }: { id: string; hid: string; title: string; sub?: string; split?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} className={split ? "sg-sec sg-split" : "sg-sec"} aria-labelledby={hid}>
      <h2 id={hid} className="sg-h2">{title}</h2>
      {sub && <p className="sg-sub">{sub}</p>}
      <div className="sx tr-root sg-sx">{children}</div>
    </section>
  );
}
