import type { Metadata } from "next";
import { RequireAuth } from "@/components/require-auth";
import { ScorecardView } from "@/components/scorecard-view";

export const metadata: Metadata = { title: "Scorecard" };

export default function ScorecardPage() {
  return (
    <RequireAuth>
      <ScorecardView />
    </RequireAuth>
  );
}
