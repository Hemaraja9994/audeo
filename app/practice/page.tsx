import type { Metadata } from "next";
import { PracticeView } from "@/components/practice-view";
import { RequireAuth } from "@/components/require-auth";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <RequireAuth>
      <PracticeView />
    </RequireAuth>
  );
}
