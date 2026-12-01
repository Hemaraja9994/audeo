"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";
import { LogoMark } from "@/components/logo-mark";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, api } from "@/lib/client";
import { safeNext } from "@/lib/validate";
import type { PublicUser } from "@/lib/types";

function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-4.25rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#9f1239] lg:flex lg:flex-col lg:justify-between">
        <div className="audeo-dots absolute inset-0" aria-hidden="true" />
        <div className="relative flex flex-1 flex-col justify-end p-10 text-white">
          <p className="text-4xl font-extrabold leading-tight">Practise with purpose.</p>
          <p className="text-4xl font-extrabold text-red-300">Walk in prepared.</p>
          <p className="mt-4 max-w-md text-white/85">Syllabus-mapped audiology MCQs, mock papers and weekly tests for BASLP students.</p>
          <svg viewBox="0 0 360 56" className="mt-10 w-full text-white/60" aria-hidden="true">
            <polyline fill="none" stroke="currentColor" strokeWidth="2" points="0,28 20,28 28,10 38,46 48,18 58,28 360,28" />
          </svg>
        </div>
      </div>
      <div className="flex items-center justify-center px-4 py-10">{children}</div>
    </div>
  );
}

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const router = useRouter();
  const params = useSearchParams();
  const { setUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    };
    setPending(true);
    try {
      const data = await api<{ user: PublicUser; recoveryCode?: string }>(signup ? "/api/auth/signup" : "/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setUser(data.user);
      if (signup && data.recoveryCode) {
        setRecoveryCode(data.recoveryCode);
        return;
      }
      router.push(safeNext(params.get("next")));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function copyCode() {
    if (!recoveryCode) return;
    try {
      await navigator.clipboard.writeText(recoveryCode);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (recoveryCode) {
    return (
      <AuthShell>
        <Card className="w-full max-w-md border-0 shadow-none">
          <CardHeader className="items-center text-center">
            <LogoMark className="h-10 w-10" />
            <h1 className="pt-2 font-serif text-3xl font-semibold tracking-tight">Save your recovery code</h1>
            <CardDescription>
              Your account is open. This code is the way back in if you forget the password. It is shown only once.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="rounded-xl bg-left-tint px-4 py-4 text-center font-mono text-lg font-semibold tracking-widest text-ink">
              {recoveryCode}
            </p>
            <Button type="button" variant="outline" className="w-full" onClick={() => void copyCode()}>
              {copied ? "Copied" : "Copy code"}
            </Button>
            <label className="flex items-start gap-3 text-sm leading-relaxed text-ink">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-red-600"
                checked={saved}
                onChange={(event) => setSaved(event.target.checked)}
              />
              I have written this code down and stored it somewhere safe.
            </label>
          </CardContent>
          <CardFooter>
            <Button type="button" className="w-full" disabled={!saved} onClick={() => router.push("/dashboard")}>
              Go to my dashboard
            </Button>
          </CardFooter>
        </Card>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <Card className="w-full max-w-md border-0 shadow-none">
        <CardHeader className="items-center text-center">
          <LogoMark className="h-10 w-10" />
          <h1 className="pt-2 font-serif text-3xl font-semibold tracking-tight">
            {signup ? "Create your free account" : "Log in to Audeo"}
          </h1>
          <CardDescription>
            {signup
              ? "Start practising syllabus-mapped audiology MCQs. Your scores are saved to this account."
              : "Welcome back. Pick up where you left off."}
          </CardDescription>
        </CardHeader>
        <form onSubmit={onSubmit}>
          <CardContent className="space-y-4">
            {signup && (
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <Label htmlFor="password">Password</Label>
                {!signup && (
                  <Link href="/forgot" className="text-xs font-semibold text-left-ink underline-offset-4 hover:underline">
                    Forgot password?
                  </Link>
                )}
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={signup ? "new-password" : "current-password"}
                required
                minLength={8}
                maxLength={200}
                aria-describedby="password-hint"
              />
              <p id="password-hint" className="text-xs text-mute">At least 8 characters.</p>
            </div>
            {error && (
              <p role="alert" className="rounded-xl bg-right-tint px-3.5 py-3 text-sm text-ink">
                {error}
              </p>
            )}
          </CardContent>
          <CardFooter className="flex-col gap-4">
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Please wait…" : signup ? "Create free account" : "Log in"}
            </Button>
            <p className="text-sm text-mute">
              {signup ? "Already have an account? " : "New to Audeo? "}
              <Link href={signup ? "/login" : "/signup"} className="rounded font-semibold text-left-ink underline-offset-4 hover:underline">
                {signup ? "Log in" : "Create a free account"}
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </AuthShell>
  );
}
