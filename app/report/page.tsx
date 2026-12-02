import type { Metadata } from "next";
import { ReportView } from "@/components/report-view";
import { RequireAuth } from "@/components/require-auth";

export const metadata: Metadata = { title: "Performance report" };

export default function ReportPage() {
  return (
    <RequireAuth>
      <ReportView />
    </RequireAuth>
  );
}
