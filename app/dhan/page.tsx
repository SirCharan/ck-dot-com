import type { Metadata } from "next";
import { getTrackRecord } from "@/lib/trackRecord";
import DhanView from "@/paper/pages/dhan/DhanView";

export const metadata: Metadata = {
  alternates: { canonical: "/dhan" },
  title: "Dhan track record — Charandeep Kapoor",
  description:
    "Charandeep Kapoor's live Dhan trading track record: aggregate P&L, Sharpe, drawdown and win-rate, updated daily. Illustrative only; not investment advice.",
};

export default async function DhanPage() {
  const data = await getTrackRecord();
  return <DhanView data={data} />;
}
