import type { Metadata } from "next";
import StockySignals from "@/paper/pages/stocky-signals/StockySignals";

export const metadata: Metadata = {
  alternates: { canonical: "/stocky-signals" },
  title: "Stocky Signals",
  description:
    "Stocky Signals is paused and will be back soon. Telegram signals copied from algorithmic strategies that trade options and stocks. Not investment advice.",
};

export default function StockySignalsPage() {
  return <StockySignals />;
}
