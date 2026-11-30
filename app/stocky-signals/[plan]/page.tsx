import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlanPage from "@/paper/pages/stocky-signals/PlanPage";
import { PLANS } from "@/paper/pages/stocky-signals/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return PLANS.map((p) => ({ plan: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ plan: string }> }): Promise<Metadata> {
  const { plan: slug } = await params;
  const plan = PLANS.find((p) => p.slug === slug);
  if (!plan) return {};
  return {
    alternates: { canonical: `/stocky-signals/${plan.slug}` },
    title: `${plan.name} | Stocky Signals`,
    description: `${plan.name} plan for Stocky Signals, which is paused and will be back soon. ${plan.trades} Not investment advice.`,
  };
}

export default async function StockyPlanPage({ params }: { params: Promise<{ plan: string }> }) {
  const { plan: slug } = await params;
  const plan = PLANS.find((p) => p.slug === slug);
  if (!plan) notFound();
  return <PlanPage plan={plan} />;
}
