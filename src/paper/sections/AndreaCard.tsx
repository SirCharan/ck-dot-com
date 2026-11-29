import { PROOF } from "@/press/lib/proof";
import { AndreaLead } from "@/press/components/AndreaLead";

export default function AndreaCard() {
  const a = PROOF.ships.find((s) => s.title === "Andrea's World")!;
  return (
    <section className="ph-section ph-andrea" aria-labelledby="andrea-h">
      <div className="ph-wrap">
        <h2 id="andrea-h" className="paper-h2">
          Something I built for the craft
        </h2>
        <p className="ph-sectionline">
          A hand-built 3D island with landmarks, rides and a stage. Press play to open it here.
        </p>
        <div className="paper-andrea">
          <AndreaLead title={a.title} line={a.line} cover={a.cover} alt={a.alt} />
        </div>
      </div>
    </section>
  );
}
