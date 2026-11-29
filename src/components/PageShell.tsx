import type { ReactNode } from "react";
import { PressShell, PressFrame } from "@/press/components/PressShell";

/** Dark routes use PROOF PRESS shell (greenfield). */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <PressShell>{children}</PressShell>
  );
}

export function PageIntro({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: string;
  lede: string;
}) {
  return <PressFrame kicker={kicker} title={title} lede={lede} />;
}
