import type { Metadata } from "next";
import { Suspense } from "react";
import { StudyFrame } from "@/components/study/frame";
import { PracticeDesk } from "@/components/study/practice-desk";

export const metadata: Metadata = { title: "Build your own practice" };

export default function PracticePage() {
  return (
    <StudyFrame>
      <Suspense fallback={<p className="text-sm text-mute">Loading practice…</p>}>
        <PracticeDesk />
      </Suspense>
    </StudyFrame>
  );
}
