const BROKERS = [
  { name: "Dhan", file: "dhan", w: 80, h: 28 },
  { name: "Zerodha", file: "zerodha", w: 152, h: 20 },
  { name: "Groww", file: "groww", w: 108, h: 36 },
  // Angel One mark from Wikimedia Commons (File:Angel_One_Logo.svg, sourced from angelone.in), saved as is
  { name: "Angel One", file: "angel-one", w: 136, h: 28 },
  { name: "Delta Exchange", file: "delta-exchange", w: 130, h: 28 },
];
// five logos are short: repeat them so one set is wider than a 1920px screen
const REPEATS = 4;

export default function Brokers() {
  return (
    <div className="sg-brokers" role="group" aria-label="Brokers" tabIndex={0}>
      <div className="sg-track">
        {[false, true].map((dup) => (
          <div key={String(dup)} className={dup ? "sg-set sg-dup" : "sg-set"} aria-hidden={dup || undefined}>
            {Array.from({ length: REPEATS }, (_, r) =>
              BROKERS.map((b) => (
                <img
                  key={`${r}-${b.file}`}
                  className={r ? "sg-bk sg-rep" : "sg-bk"}
                  src={`/images/signals/brokers/${b.file}.svg`}
                  alt={dup || r ? "" : b.name}
                  width={b.w}
                  height={b.h}
                  aria-hidden={dup || r ? true : undefined}
                />
              )),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
