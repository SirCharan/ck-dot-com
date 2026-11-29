import type { Metadata } from "next";
import StockySignals from "@/paper/pages/stocky-signals/StockySignals";

export const metadata: Metadata = {
  alternates: { canonical: "/stocky-signals" },
  title: "Stocky Signals",
  description:
    "Stocky Signals is paused and will be back soon: trade signals on Telegram from algorithmic option strategies and a long-term stock portfolio, with a risk layer in between. Not investment advice.",
};

export default function StockySignalsPage() {
  return <StockySignals />;
}
