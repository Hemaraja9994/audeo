import type { Metadata } from "next";
import { HistoryView } from "@/components/history-view";
import { RequireAuth } from "@/components/require-auth";

export const metadata: Metadata = { title: "History" };

export default function HistoryPage() {
  return (
    <RequireAuth>
      <HistoryView />
    </RequireAuth>
  );
}
