"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/client";
import type { Bloom, ProgressResponse } from "@/lib/types";
import { useAuth } from "@/components/auth-provider";

const BLOOM_ORDER: Bloom[] = ["Remember", "Understand", "Apply", "Analyse"];

export function DashboardView() {
  const { user } = useAuth();
  const [data, setData] = useState<ProgressResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api<ProgressResponse>("/api/progress")
      .then((progress) => {
        if (!cancelled) setData(progress);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Your progress could not be loaded.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const first = user?.name.split(" ")[0] ?? "there";
  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <div className="container py-8 pb-24 md:pb-12">
      <p className="text-sm text-mute">{today}</p>
      <h1 className="mt-1 font-serif text-4xl font-semibold tracking-tight">Welcome back, {first}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
        {data
          ? data.bankSize === data.bookSize
            ? `All ${data.bankSize.toLocaleString("en-IN")} syllabus-mapped MCQs are loaded. Every score is saved to your account.`
            : `${data.bankSize.toLocaleString("en-IN")} MCQs are loaded. The book lists ${data.bookSize.toLocaleString("en-IN")}. Every score is saved to your account.`
          : "Every score is saved to your account."}
      </p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-right-tint px-4 py-3 text-sm">{error}</p>}
      {!data && !error && <p className="mt-6 text-sm text-mute" role="status">Loading your progress…</p>}
      {data && (
        <div className="mt-8 space-y-5">
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl bg-ink p-6 text-background lg:col-span-2">
              <p className="font-mono text-[11px] tracking-widest text-blue-200">CONTINUE</p>
              {data.continue ? (
                <>
                  <h2 className="mt-3 font-serif text-3xl leading-tight">{data.continue.title}</h2>
                  <p className="mt-2 text-sm text-slate-300">
                    Chapter {data.continue.chapter} · {data.continue.chapterTitle}
                  </p>
                  <p className="mt-4 text-sm text-slate-300">
                    {data.continue.done} of {data.continue.items} done
                    {data.continue.accuracy !== null ? ` · ${data.continue.accuracy}% correct on your latest answers` : ""}
                  </p>
                  <Link href={`/learn?subject=${encodeURIComponent(data.continue.code)}`} className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-right px-4 font-semibold text-white">
                    Resume subject
                  </Link>
                </>
              ) : (
                <p className="mt-3 text-slate-300">Start with any subject. Your place will be remembered.</p>
              )}
            </div>
            <div className="rounded-2xl border bg-card p-6">
              <p className="font-mono text-[11px] tracking-widest text-right-ink">WEEKLY TEST · {data.weekly.week}</p>
              <h2 className="mt-3 font-serif text-2xl leading-tight">{data.weekly.size} items · new each Monday</h2>
              <p className="mt-2 flex-1 text-sm text-mute">
                {data.weekly.submitted && data.weekly.score !== null
                  ? `This week you scored ${data.weekly.score} / ${data.weekly.total}.`
                  : "Open all week. Explanations appear after you submit."}
              </p>
              <Link href="/weekly" className="mt-4 inline-flex min-h-11 items-center rounded-xl border-2 border-ink px-4 text-sm font-semibold">
                {data.weekly.submitted ? "Review this week" : "Start this week’s set"}
              </Link>
            </div>
          </div>

          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border bg-card p-5">
              <dt className="text-sm text-mute">Practised</dt>
              <dd className="mt-1 font-serif text-4xl">{data.attempted}<span className="font-sans text-base text-mute"> / {data.bankSize}</span></dd>
              <p className="mt-1 text-sm text-mute">Latest answer on each item</p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <dt className="text-sm text-mute">Accuracy</dt>
              <dd className="mt-1 font-serif text-4xl">{data.accuracy === null ? "—" : `${data.accuracy}%`}</dd>
              <p className="mt-1 text-sm text-mute">{data.mistakes} still incorrect</p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <dt className="text-sm text-mute">Streak</dt>
              <dd className="mt-1 font-serif text-4xl">{data.streak}<span className="font-sans text-base text-mute"> days</span></dd>
              <p className="mt-1 text-sm text-mute">Counted in India time</p>
            </div>
          </dl>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border bg-card p-6">
              <h2 className="text-base font-semibold">Accuracy by Bloom level</h2>
              <ul className="mt-4 space-y-3">
                {BLOOM_ORDER.map((level) => {
                  const stat = data.byBloom[level];
                  const pct = stat.total ? Math.round((stat.correct / stat.total) * 100) : 0;
                  return (
                    <li key={level} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm">
                      <span>{level}</span>
                      <span className="h-2.5 overflow-hidden rounded-full bg-muted">
                        <span className="block h-full rounded-full bg-left" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="text-right font-mono text-xs">{stat.total ? `${pct}%` : "—"}</span>
                    </li>
                  );
                })}
              </ul>
              <Link href="/practice" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-left-ink">
                Build a practice set
              </Link>
            </section>
            <section className="rounded-2xl border bg-card p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-base font-semibold">Progress by subject</h2>
                <Link href="/learn" className="text-sm font-semibold text-left-ink">All subjects</Link>
              </div>
              <ul className="mt-3 divide-y">
                {data.subjects.map((subject) => {
                  const pct = subject.practiceItems ? Math.round((subject.done / subject.practiceItems) * 100) : 0;
                  return (
                    <li key={subject.code}>
                      <Link href={`/learn?subject=${encodeURIComponent(subject.code)}`} className="grid grid-cols-[3.2rem_1fr_4.5rem] items-center gap-3 py-2.5 text-ink no-underline">
                        <span className="font-mono text-xs text-left-ink">{subject.code}</span>
                        <span>
                          <span className="block truncate text-sm">{subject.title}</span>
                          <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-muted">
                            <span className="block h-full bg-right" style={{ width: `${pct}%` }} />
                          </span>
                        </span>
                        <span className="text-right font-mono text-xs text-mute">{subject.done}/{subject.practiceItems}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Link href="/reference" className="rounded-2xl border bg-card p-5 hover:border-left">
              <h2 className="font-semibold">Clinic cards</h2>
              <p className="mt-1 text-sm text-mute">Degrees, tympanograms, symbols, masking and the Indian names examiners ask for.</p>
            </Link>
            <Link href="/mock" className="rounded-2xl border bg-card p-5 hover:border-left">
              <h2 className="font-semibold">Sample mock paper</h2>
              <p className="mt-1 text-sm text-mute">
                {data.lastMock ? `Last paper ${data.lastMock.score} / ${data.lastMock.total}.` : "Timed, with a question palette. Explanations after you submit."}
              </p>
            </Link>
            <Link href="/account" className="rounded-2xl border bg-card p-5 hover:border-left">
              <h2 className="font-semibold">Account</h2>
              <p className="mt-1 text-sm text-mute">Change your password, make a new recovery code, or log out.</p>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
