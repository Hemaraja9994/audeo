"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, api } from "@/lib/client";
import type { PublicUser } from "@/lib/types";

export function ForgotForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const data = await api<{ user: PublicUser; message: string }>("/api/auth/recover", {
        method: "POST",
        body: JSON.stringify({
          email: String(form.get("email") ?? ""),
          recoveryCode: String(form.get("recoveryCode") ?? ""),
          password: String(form.get("password") ?? ""),
        }),
      });
      setUser(data.user);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The password could not be reset.");
    } finally {
      setPending(false);
    }
  }

  async function sendEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const data = await api<{ message: string }>("/api/auth/forgot", {
        method: "POST",
        body: JSON.stringify({ email: String(form.get("email") ?? "") }),
      });
      setNotice(data.message);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The email could not be sent.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="container max-w-md py-14 sm:py-20">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Reset your password</h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        Use the recovery code you saved when you created the account. It works without email.
      </p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="recoveryCode">Recovery code</Label>
          <Input id="recoveryCode" name="recoveryCode" autoComplete="off" required placeholder="ABCD-EFGH-JKLM-NPQR" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </div>
        {error && <p role="alert" className="rounded-xl bg-bad-tint px-3 py-3 text-sm text-bad-ink">{error}</p>}
        <Button type="submit" className="w-full" disabled={pending}>Set new password</Button>
      </form>

      <form onSubmit={sendEmail} className="mt-10 space-y-3 border-t pt-6">
        <h2 className="text-lg font-semibold">Email me a link instead</h2>
        <p className="text-sm text-mute">This works only after the site owner has switched on email. If it is not on yet, use the recovery code above.</p>
        <Label htmlFor="email-link" className="sr-only">Email</Label>
        <Input id="email-link" name="email" type="email" autoComplete="email" required />
        <Button type="submit" variant="outline" disabled={pending}>Send a reset link</Button>
        {notice && <p role="status" className="text-sm leading-relaxed">{notice}</p>}
      </form>
      <p className="mt-6 text-sm">
        <Link href="/login" className="font-semibold text-left-ink">Back to log in</Link>
      </p>
    </div>
  );
}
