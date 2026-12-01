import type { Metadata } from "next";
import { StudyFrame } from "@/components/study/frame";
import { WeeklyDesk } from "@/components/study/sittings";

export const metadata: Metadata = { title: "Weekly test" };

export default function WeeklyPage() {
  return (
    <StudyFrame>
      <WeeklyDesk />
    </StudyFrame>
  );
}
