import type { Metadata } from "next";
import { ResumeDocument } from "@/paper/pages/resume/ResumePage";
import { RESUME } from "@/data/resume";

export const metadata: Metadata = {
  alternates: { canonical: "/resume" },
  title: "Résumé",
  description:
    "Charandeep Kapoor, AI Product Manager at Delta Exchange. One page: shipped AI systems, experience, skills, education and certifications.",
};

export default function ResumePage() {
  return (
    <ResumeDocument
      resume={RESUME}
      pdfHref="/charandeep-kapoor-resume.pdf"
      alt={{ label: "Engineering version", href: "/resume/eng" }}
    />
  );
}
