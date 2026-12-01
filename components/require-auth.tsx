"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || user) return;
    const next = window.location.pathname + window.location.search;
    router.replace(`/login?next=${encodeURIComponent(next)}`);
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <p className="container py-16 text-sm text-mute" role="status">
        Checking your account…
      </p>
    );
  }
  return <>{children}</>;
}
