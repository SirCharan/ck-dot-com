import type { Metadata } from "next";
import { getTrackRecord } from "@/lib/trackRecord";
import TrackRecordView from "@/paper/pages/track-record/TrackRecordView";

export const metadata: Metadata = {
  alternates: { canonical: "/track-record" },
  title: "Live Track Record",
  description:
    "Charandeep Kapoor's live Dhan trading track record: aggregate P&L, Sharpe, drawdown and win-rate, updated daily. Illustrative only; not investment advice.",
};

export default async function TrackRecordPage() {
  const data = await getTrackRecord();
  return <TrackRecordView data={data} />;
}
