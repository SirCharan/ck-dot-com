import type { Metadata } from "next";
import { pressSans, pressMono, pressDisplay } from "@/press/fonts";
import { getTrackRecord } from "@/lib/trackRecord";
import { getDrishtiStats } from "@/press/lib/drishti";
import "@/press/tokens.css";
import "@/paper/paper.css";
import "@/paper/home.css";
import SmoothScroll from "@/paper/motion/SmoothScroll";
import Cursor from "@/paper/motion/Cursor";
import PaperNav from "@/paper/shell/PaperNav";
import PaperFooter from "@/paper/shell/PaperFooter";
import Hero from "@/paper/sections/Hero";
import StatsStrip from "@/paper/sections/StatsStrip";
import AgentsScene from "@/paper/sections/AgentsScene";
import WorkIndex from "@/paper/sections/WorkIndex";
import AndreaCard from "@/paper/sections/AndreaCard";
import TrackScene from "@/paper/sections/TrackScene";
import { Writing, About } from "@/paper/sections/WritingAbout";

export const metadata: Metadata = {
  title: "Home prototype",
  robots: { index: false, follow: false },
};

export default async function HomePrototype() {
  const [dhan, drishti] = await Promise.all([getTrackRecord(), getDrishtiStats()]);
  return (
    <div className={`${pressSans.variable} ${pressMono.variable} ${pressDisplay.variable}`}>
      <div className="paper ph-root">
        <SmoothScroll />
        <Cursor />
        <PaperNav homeHref="/lab/home" />
        <main id="main">
          <Hero />
          <StatsStrip />
          <AgentsScene />
          <WorkIndex drishti={drishti} />
          <AndreaCard />
          <TrackScene dhan={dhan} />
          <Writing />
          <About />
        </main>
        <PaperFooter drishti={drishti} />
      </div>
    </div>
  );
}
