import type { Payload } from "@/lib/trackRecord";
import type { DrishtiStats } from "@/press/lib/drishti";
import { PressShell } from "@/press/components/PressShell";
import "@/paper/home.css";
import Hero from "@/paper/sections/Hero";
import StatsStrip from "@/paper/sections/StatsStrip";
import AgentsScene from "@/paper/sections/AgentsScene";
import WorkIndex from "@/paper/sections/WorkIndex";
import AndreaCard from "@/paper/sections/AndreaCard";
import TrackScene from "@/paper/sections/TrackScene";
import { Writing, About } from "@/paper/sections/WritingAbout";

/** The home page: paper shell around the hero, scenes and project rows. Data comes from app/page.tsx. */
export default function PaperHome({ dhan, drishti }: { dhan: Payload | null; drishti: DrishtiStats | null }) {
  return (
    <PressShell bare>
      <main>
        <Hero />
        <StatsStrip />
        <AgentsScene />
        <WorkIndex drishti={drishti} />
        <AndreaCard />
        <TrackScene dhan={dhan} />
        <Writing />
        <About />
      </main>
    </PressShell>
  );
}
