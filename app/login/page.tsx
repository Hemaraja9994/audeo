import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Log in",
  alternates: { canonical: "/login" },
  openGraph: {
    type: "website",
    siteName: "Audeo",
    url: "/login",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Praxis in Audiology — the online examination and self-paced learning portal for BASLP entrance and job-entry examinations." }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="container py-16 text-sm text-mute">Loading…</p>}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
