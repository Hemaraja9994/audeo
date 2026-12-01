import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetForm } from "@/components/reset-form";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPage() {
  return (
    <Suspense fallback={<p className="container py-16 text-sm text-mute">Loading…</p>}>
      <ResetForm />
    </Suspense>
  );
}
