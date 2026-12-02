"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, api } from "@/lib/client";
import type { PublicUser } from "@/lib/types";

export function ResetForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const router = useRouter();
  const { setUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const data = await api<{ user: PublicUser }>("/api/auth/reset", {
        method: "POST",
        body: JSON.stringify({ token, password: String(form.get("password") ?? "") }),
      });
      setUser(data.user);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The password could not be reset.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="container max-w-md py-14">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Choose a new password</h1>
      {!token && <p className="mt-4 text-sm">This reset link is incomplete. Use the recovery code on the forgot-password page.</p>}
      {token && (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">New password</Label>
            <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          </div>
          {error && <p role="alert" className="rounded-xl bg-bad-tint px-3 py-3 text-sm text-bad-ink">{error}</p>}
          <Button type="submit" disabled={pending}>Update password</Button>
        </form>
      )}
    </div>
  );
}
