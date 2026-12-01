"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createAccount, loginAccount } from "@/lib/account";
import { STAGES } from "@/lib/subjects";
import { firstField, validateLogin, validateSignup, type FieldErrors, type FieldName, type SignupValues } from "@/lib/validate";

const EMPTY: SignupValues = { name: "", email: "", password: "", confirm: "", institution: "", stage: "" };

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/study";
  return value;
}

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [values, setValues] = useState<SignupValues>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const [created, setCreated] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const errorId = useId();

  useEffect(() => {
    if (created) headingRef.current?.focus();
  }, [created]);

  function set<K extends keyof SignupValues>(key: K, value: SignupValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key as FieldName] && !current.form) return current;
      const nextErrors = { ...current };
      delete nextErrors[key as FieldName];
      delete nextErrors.form;
      return nextErrors;
    });
  }

  function focusField(field: FieldName | null) {
    if (!field || field === "form") {
      formRef.current?.querySelector<HTMLElement>("[role='alert']")?.focus();
      return;
    }
    formRef.current?.querySelector<HTMLElement>(`#${field}`)?.focus();
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const local = signup ? validateSignup(values) : validateLogin(values.email, values.password);
    if (Object.keys(local).length) {
      setErrors(local);
      focusField(firstField(local));
      return;
    }
    setBusy(true);
    const result = signup
      ? await createAccount(values)
      : await loginAccount(values.email, values.password);
    setBusy(false);
    if (!result.ok) {
      setErrors(result.errors);
      focusField(firstField(result.errors));
      return;
    }
    if (signup) {
      setCreated(result.account.name);
      return;
    }
    router.push(next);
  }

  if (created) {
    return (
      <AuthLayout
        title="Account created"
        headingRef={headingRef}
        lede={`${created.split(" ")[0]}, your study desk is ready on this device.`}
      >
        <div role="status" className="space-y-3 text-sm leading-relaxed text-ink">
          <p>You are signed in. Scores, mistakes and concerns will be saved in this browser, including if you install Audeo.</p>
          <p>Use the same phone or computer to log in again. Audeo does not email a password reset, because the account is not sent to a server.</p>
        </div>
        <Button asChild className="mt-6 w-full">
          <Link href={next}>Go to your study desk</Link>
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={signup ? "Create your free account" : "Log in to Audeo"}
      lede={
        signup
          ? "Your progress, scores and weak areas are saved with this account on this device."
          : "Welcome back. Use the email and password you saved on this device."
      }
    >
      <form ref={formRef} method="post" action={signup ? "/signup" : "/login"} onSubmit={onSubmit} noValidate className="space-y-4">
        {signup ? (
          <Field id="name" label="Full name" error={errors.name}>
            <Input id="name" name="name" autoComplete="name" value={values.name} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} onChange={(event) => set("name", event.target.value)} />
          </Field>
        ) : null}
        <Field id="email" label="Email" error={errors.email}>
          <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" value={values.email} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} onChange={(event) => set("email", event.target.value)} />
        </Field>
        <Field id="password" label="Password" error={errors.password} hint={signup ? "At least 8 characters, with a letter and a number." : undefined}>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={signup ? "new-password" : "current-password"}
              value={values.password}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={[signup ? "password-hint" : null, errors.password ? "password-error" : null].filter(Boolean).join(" ") || undefined}
              className="pr-12"
              onChange={(event) => set("password", event.target.value)}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-mute"
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </Field>
        {signup ? (
          <Field id="confirm" label="Confirm password" error={errors.confirm}>
            <Input id="confirm" name="confirm" type={showPassword ? "text" : "password"} autoComplete="new-password" value={values.confirm} aria-invalid={Boolean(errors.confirm)} aria-describedby={errors.confirm ? "confirm-error" : undefined} onChange={(event) => set("confirm", event.target.value)} />
          </Field>
        ) : null}
        {signup ? (
          <Field id="institution" label="College or institution" hint="Optional.">
            <Input id="institution" name="institution" autoComplete="organization" value={values.institution} aria-describedby="institution-hint" onChange={(event) => set("institution", event.target.value)} />
          </Field>
        ) : null}
        {signup ? (
          <Field id="stage" label="Current stage" error={errors.stage}>
            <select
              id="stage"
              name="stage"
              value={values.stage}
              aria-invalid={Boolean(errors.stage)}
              aria-describedby={errors.stage ? "stage-error" : undefined}
              onChange={(event) => set("stage", event.target.value)}
              className="flex h-11 w-full rounded-xl border border-input bg-background px-3.5 text-base text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-left-ink focus-visible:ring-offset-1 sm:text-sm"
            >
              <option value="">Choose one</option>
              {STAGES.map((stage) => (
                <option key={stage} value={stage}>{stage}</option>
              ))}
            </select>
          </Field>
        ) : null}

        {errors.form ? (
          <p id={errorId} role="alert" tabIndex={-1} className="rounded-xl bg-right-tint px-3.5 py-3 text-sm text-ink outline-none">
            {errors.form}
          </p>
        ) : (
          <p role="status" className="sr-only">{busy ? (signup ? "Creating your account" : "Checking your details") : ""}</p>
        )}

        <Button type="submit" className="w-full" disabled={!hydrated || busy}>
          {busy ? (signup ? "Creating account…" : "Logging in…") : signup ? "Create free account" : "Log in"}
        </Button>
        <p className="text-center text-sm text-mute">
          {signup ? "Already have an account? " : "New to Audeo? "}
          <Link href={signup ? `/login?next=${encodeURIComponent(next)}` : `/signup?next=${encodeURIComponent(next)}`} className="font-semibold text-left-ink underline-offset-4 hover:underline">
            {signup ? "Log in" : "Create a free account"}
          </Link>
        </p>
        {!signup ? (
          <p className="text-center text-xs leading-relaxed text-mute">
            Passwords stay on this device. If you signed up on another phone or computer, create the account again here.
          </p>
        ) : null}
      </form>
    </AuthLayout>
  );
}

function AuthLayout({
  title, lede, children, headingRef,
}: {
  title: string;
  lede: string;
  children: React.ReactNode;
  headingRef?: React.Ref<HTMLHeadingElement>;
}) {
  return (
    <div className="container grid items-start gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_28rem] lg:py-16">
      <aside className="order-2 lg:order-1">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-left-ink">Praxis Series · Audiology</p>
        <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Practise with a reason for every answer.</h2>
        <ul className="mt-6 space-y-3 text-sm leading-relaxed text-ink">
          <li>Learn by the RCI syllabus, or build a set from your weak spots.</li>
          <li>Sit a timed sample paper and see the score by subject.</li>
          <li>A fresh weekly set every Monday.</li>
          <li>Nothing you type is sent to a server. It stays in this browser.</li>
        </ul>
      </aside>
      <section className="order-1 rounded-2xl border bg-card p-5 shadow-sm sm:p-7 lg:order-2">
        <h1 ref={headingRef} tabIndex={-1} className="font-serif text-3xl font-semibold tracking-tight outline-none">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-mute">{lede}</p>
        <div className="mt-6">{children}</div>
      </section>
    </div>
  );
}

function Field({
  id, label, error, hint, children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p id={`${id}-hint`} className="text-xs text-mute">{hint}</p> : null}
      {error ? <p id={`${id}-error`} role="alert" className="text-sm font-medium text-right-ink">{error}</p> : null}
    </div>
  );
}
