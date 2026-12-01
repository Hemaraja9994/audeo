import type { Metadata } from "next";
import { StudyFrame } from "@/components/study/frame";
import { ProgressDesk } from "@/components/study/sittings";

export const metadata: Metadata = { title: "Your progress" };

export default function ProgressPage() {
  return (
    <StudyFrame>
      <ProgressDesk />
    </StudyFrame>
  );
}
