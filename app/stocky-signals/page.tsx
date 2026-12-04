import type { Metadata } from "next";
import MainPage, { FROM_PRICE } from "@/stocky/MainPage";

const title = "Stocky Signals: every trade from four plans, on Telegram";
const description = `Trade signals on Telegram for Indian F&O and stock traders: option buying, option selling, stocks and swing. From ${FROM_PRICE} a month. Opening soon; founding members pay nothing until signals start. Not investment advice.`;

export const metadata: Metadata = {
  alternates: { canonical: "/stocky-signals" },
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/stocky-signals", siteName: "Stocky Signals", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function StockySignalsPage() {
  return <MainPage />;
}
