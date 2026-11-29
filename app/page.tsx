import type { Metadata } from "next";
import PaperHome from "@/paper/PaperHome";
import { getTrackRecord } from "@/lib/trackRecord";
import { getDrishtiStats } from "@/press/lib/drishti";

export const metadata: Metadata = {
  title: "Charandeep Kapoor — Proof Press",
  description:
    "Using AI to build a money printing machine. Stocky +110% verified. Drishti live. Timelock founder. Product & AI at Delta Exchange.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [dhan, drishti] = await Promise.all([getTrackRecord(), getDrishtiStats()]);
  return <PaperHome dhan={dhan} drishti={drishti} />;
}
