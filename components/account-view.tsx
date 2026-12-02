"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { ApiError, api } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AccountView() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const data = await api<{ message: string }>("/api/auth/password", {
        method: "POST",
        body: JSON.stringify({ current: String(form.get("current") ?? ""), password: String(form.get("password") ?? "") }),
      });
      setMessage(data.message);
      event.currentTarget.reset();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The password could not be changed.");
    } finally {
      setPending(false);
    }
  }

  async function rotate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const form = new FormData(event.currentTarget);
    setPending(true);
    try {
      const data = await api<{ recoveryCode: string; message: string }>("/api/auth/recovery", {
        method: "POST",
        body: JSON.stringify({ current: String(form.get("current") ?? "") }),
      });
      setRecoveryCode(data.recoveryCode);
      setMessage(data.message);
      event.currentTarget.reset();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "A new recovery code could not be made.");
    } finally {
      setPending(false);
    }
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
    setUser(null);
    router.push("/");
  }

  return (
    <div className="container max-w-lg py-8 pb-28">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Your account</h1>
      <p className="mt-2 text-sm text-mute">{user?.name}<br />{user?.email}</p>
      {message && <p role="status" className="mt-4 rounded-xl bg-ok-tint px-4 py-3 text-sm text-ok-ink">{message}</p>}
      {recoveryCode && (
        <p className="mt-3 rounded-xl bg-card px-4 py-4 text-center font-mono text-lg font-semibold tracking-widest ring-1 ring-border">
          {recoveryCode}
        </p>
      )}
      {error && <p role="alert" className="mt-4 rounded-xl bg-bad-tint px-4 py-3 text-sm text-bad-ink">{error}</p>}

      <form onSubmit={changePassword} className="mt-8 space-y-3">
        <h2 className="text-lg font-semibold">Change password</h2>
        <div className="space-y-2">
          <Label htmlFor="current">Current password</Label>
          <Input id="current" name="current" type="password" autoComplete="current-password" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </div>
        <Button type="submit" disabled={pending}>Update password</Button>
      </form>

      <form onSubmit={rotate} className="mt-10 space-y-3">
        <h2 className="text-lg font-semibold">New recovery code</h2>
        <p className="text-sm text-mute">The old code stops working. Write the new one down before you leave this page.</p>
        <div className="space-y-2">
          <Label htmlFor="current-recovery">Current password</Label>
          <Input id="current-recovery" name="current" type="password" autoComplete="current-password" required />
        </div>
        <Button type="submit" variant="outline" disabled={pending}>Create a new code</Button>
      </form>

      <div className="mt-10">
        <Button type="button" variant="outline" onClick={() => void logout()}>Log out</Button>
      </div>
    </div>
  );
}
