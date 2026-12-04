import { signedPct } from "@/paper/pages/track-record/chartMath";

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Year rows by 12 month columns. Each cell is a signed number, coloured by sign. */
export default function MonthlyGrid({ monthly }: { monthly: { month: string; pct: number }[] }) {
  const by = new Map(monthly.map((m) => [m.month, m.pct]));
  const years = [...new Set(monthly.map((m) => m.month.slice(0, 4)))];
  return (
    <div className="tr-scroll sx-grid" data-lenis-prevent tabIndex={0} role="region" aria-label="Monthly returns in percent, scrollable">
      <table>
        <thead>
          <tr>
            <th scope="col">Year</th>
            {MON.map((m) => (
              <th key={m} scope="col" className="tr-num">
                {m}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {years.map((y) => (
            <tr key={y}>
              <th scope="row">{y}</th>
              {MON.map((_, i) => {
                const v = by.get(`${y}-${String(i + 1).padStart(2, "0")}`);
                return v == null ? (
                  <td key={i} className="tr-num sx-nil">
                    –
                  </td>
                ) : (
                  <td key={i} className={`tr-num ${v > 0 ? "tr-pos" : v < 0 ? "tr-neg" : ""}`}>
                    {signedPct(v, 1).replace("%", "")}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
