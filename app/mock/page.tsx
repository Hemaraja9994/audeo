import type { Metadata } from "next";
import { StudyFrame } from "@/components/study/frame";
import { MockDesk } from "@/components/study/sittings";

export const metadata: Metadata = { title: "Mock exam" };

export default function MockPage() {
  return (
    <StudyFrame>
      <MockDesk />
    </StudyFrame>
  );
}
