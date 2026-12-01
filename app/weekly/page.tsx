import type { Metadata } from "next";
import { RequireAuth } from "@/components/require-auth";
import { WeeklyView } from "@/components/weekly-view";

export const metadata: Metadata = { title: "Weekly test" };

export default function WeeklyPage() {
  return (
    <RequireAuth>
      <WeeklyView />
    </RequireAuth>
  );
}
