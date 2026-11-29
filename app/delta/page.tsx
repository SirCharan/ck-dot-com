import type { Metadata } from "next";
import DeltaPage from "@/paper/pages/delta/DeltaPage";

export const metadata: Metadata = {
  alternates: { canonical: "/delta" },
  title: "Work at Delta Exchange",
  description:
    "AI Product Manager at Delta Exchange, India's largest crypto derivatives exchange. I build perpetual futures, options, and the AI features across the trading and research stack.",
};

export default function Page() {
  return <DeltaPage />;
}
