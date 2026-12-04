import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PLANS } from "@/stocky/config";
import { formatINR } from "@/stocky/pricing";
import PlanPage from "@/stocky/PlanPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return PLANS.map((p) => ({ plan: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ plan: string }> }): Promise<Metadata> {
  const { plan: slug } = await params;
  const plan = PLANS.find((p) => p.slug === slug);
  if (!plan) return {};
  const title = `${plan.name} plan | Stocky Signals`;
  const description = `${plan.name} signals on Telegram: ${plan.instruments}, ${plan.holding.toLowerCase()}. ${formatINR(plan.priceMonthly)} a month, minimum capital ${formatINR(plan.minCapital)}. Full published history, monthly and daily. Opening soon. Not investment advice.`;
  return {
    alternates: { canonical: `/stocky-signals/${plan.slug}` },
    title: { absolute: title },
    description,
    openGraph: { title, description, url: `/stocky-signals/${plan.slug}`, siteName: "Stocky Signals", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function StockyPlanPage({ params }: { params: Promise<{ plan: string }> }) {
  const { plan: slug } = await params;
  const plan = PLANS.find((p) => p.slug === slug);
  if (!plan) notFound();
  return <PlanPage plan={plan} />;
}
