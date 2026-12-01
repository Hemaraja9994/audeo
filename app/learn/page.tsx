import type { Metadata } from "next";
import { Suspense } from "react";
import { LearnView } from "@/components/learn-view";
import { RequireAuth } from "@/components/require-auth";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<p className="container py-10 text-sm text-mute">Loading subjects…</p>}>
        <LearnView />
      </Suspense>
    </RequireAuth>
  );
}
