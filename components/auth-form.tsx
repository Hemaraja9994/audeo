"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import { LogoMark } from "@/components/logo-mark";

type Field = { id: string; label: string; type: string; autoComplete: string; minLength?: number };

/**
 * Stub form — no backend yet. Submitting validates the fields in the
 * browser and shows a notice; nothing is sent anywhere.
 */
export function AuthForm({
  mode,
}: {
  mode: "login" | "signup";
}) {
  const [sent, setSent] = useState(false);
  const signup = mode === "signup";
  const fields: Field[] = signup
    ? [
        { id: "name", label: "Full name", type: "text", autoComplete: "name" },
        { id: "email", label: "Email", type: "email", autoComplete: "email" },
        { id: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 8 },
      ]
    : [
        { id: "email", label: "Email", type: "email", autoComplete: "email" },
        { id: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ];

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div className="container flex justify-center py-14 sm:py-20">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <LogoMark className="h-10 w-10" />
          <h1 className="pt-2 font-serif text-3xl font-semibold tracking-tight">
            {signup ? "Create your free account" : "Log in to Audeo"}
          </h1>
          <CardDescription>
            {signup ? "Start practising 2,000 syllabus-mapped audiology MCQs." : "Welcome back. Pick up where you left off."}
          </CardDescription>
        </CardHeader>
        <form onSubmit={onSubmit} noValidate={false}>
          <CardContent className="space-y-4">
            {fields.map((f) => (
              <div key={f.id} className="space-y-2">
                <Label htmlFor={f.id}>{f.label}</Label>
                <Input
                  id={f.id}
                  name={f.id}
                  type={f.type}
                  autoComplete={f.autoComplete}
                  required
                  minLength={f.minLength}
                  aria-describedby={f.minLength ? `${f.id}-hint` : undefined}
                />
                {f.minLength && (
                  <p id={`${f.id}-hint`} className="text-xs text-mute">At least {f.minLength} characters.</p>
                )}
              </div>
            ))}
            <div role="status" aria-live="polite" className="min-h-0">
              {sent && (
                <p className="rounded-xl bg-left-tint px-3.5 py-3 text-sm text-ink">
                  Accounts open soon. This preview does not store or send any details yet.
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-4">
            <Button type="submit" className="w-full">
              {signup ? "Create free account" : "Log in"}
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
    </div>
  );
}
