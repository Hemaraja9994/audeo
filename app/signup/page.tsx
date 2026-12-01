import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create free account" };

export default function SignupPage() {
  return (
    <Suspense fallback={<p className="container py-16 text-sm text-mute">Loading the form…</p>}>
      <AuthForm mode="signup" />
    </Suspense>
  );
}
