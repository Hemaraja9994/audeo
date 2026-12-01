import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="container py-16 text-sm text-mute">Loading the form…</p>}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
