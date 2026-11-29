/** Series groupings, in reading order. The first slug of each is the series opener. */
export interface Series {
  id: string;
  title: string;
  slugs: string[];
}

export const SERIES: Series[] = [
  {
    id: "perps",
    title: "Protected perps",
    slugs: ["perps-payoff", "exchange-payoffs", "lps-downside", "web2-perps", "clubs-perps", "why-perps", "perps-next", "perps-pm-design", "extract-money"],
  },
  { id: "vc", title: "The VC journey", slugs: ["vc-motivations", "the-future", "my-ideal-company", "how-to-pitch"] },
  { id: "stocky", title: "Stocky", slugs: ["stocky-story", "stocky-ai", "stocky-third-stint", "stocky-insights"] },
];

export function seriesOf(slug: string): { series: Series; part: number } | null {
  for (const series of SERIES) {
    const i = series.slugs.indexOf(slug);
    if (i >= 0) return { series, part: i + 1 };
  }
  return null;
}

export const fmtDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};
