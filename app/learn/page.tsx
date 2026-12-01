import type { Metadata } from "next";
import { StudyFrame } from "@/components/study/frame";
import { LearnIndex } from "@/components/study/learn-desk";

export const metadata: Metadata = { title: "Learn by syllabus" };

export default function LearnPage() {
  return (
    <StudyFrame>
      <LearnIndex />
    </StudyFrame>
  );
}
