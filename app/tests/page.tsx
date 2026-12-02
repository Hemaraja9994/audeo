import type { Metadata } from "next";
import { RequireAuth } from "@/components/require-auth";
import { TestsView } from "@/components/tests-view";

export const metadata: Metadata = { title: "Scheduled tests" };

export default function TestsPage() {
  return (
    <RequireAuth>
      <TestsView />
    </RequireAuth>
  );
}
