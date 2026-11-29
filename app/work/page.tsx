import type { Metadata } from "next";
import { PressShell } from "@/press/components/PressShell";
import "@/paper/pages/work/work.css";
import WorkIndex from "@/paper/pages/work/WorkIndex";
import { buildGroups } from "@/paper/pages/work/data";

export const metadata: Metadata = {
  alternates: { canonical: "/work" },
  title: "Proof of Work",
  description:
    "Live projects and research by Charandeep Kapoor: AI trading systems, MCP servers, options tooling, and protocol research across crypto and Indian equities.",
};

export default function WorkPage() {
  const groups = buildGroups();
  return (
    <PressShell bare>
      <main>
        <div className="ph-wrap">
          <header className="wk-head">
            <h1 className="paper-display wk-h1">Things I have shipped</h1>
            <p className="wk-lede">Live products and trading systems on real capital, and the smaller things built around them.</p>
          </header>
          <WorkIndex groups={groups} />
          <div className="wk-end" />
        </div>
      </main>
    </PressShell>
  );
}
