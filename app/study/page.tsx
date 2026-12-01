import type { Metadata } from "next";
import { StudyFrame } from "@/components/study/frame";
import { Dashboard } from "@/components/study/dashboard";

export const metadata: Metadata = {
  title: "Study desk",
  description: "Continue audiology revision: syllabus, practice, a weekly set and your scores.",
};

export default function StudyPage() {
  return (
    <StudyFrame>
      <Dashboard />
    </StudyFrame>
  );
}
