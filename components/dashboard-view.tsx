"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/client";
import { Meter, ScoreRing, SubjectAttemptChart } from "@/components/usage-graphics";
import type { Bloom, ProgressResponse } from "@/lib/types";
import { useAuth } from "@/components/auth-provider";
import { GamePanel } from "@/components/game-hud";
import { usePortal } from "@/lib/portal";

const BLOOM_ORDER: Bloom[] = ["Remember", "Understand", "Apply", "Analyse"];

export function DashboardView() {
  const { user } = useAuth();
  const portal = usePortal();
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
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-text">{today}</p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-ink">Welcome back, {first}</h1>
        <Link href="/report" className="arcade-press-sm rounded-xl bg-gold px-4 py-2.5 text-sm font-extrabold text-gold-ink [--sh:#B88A00]">
          Download PDF report
        </Link>
      </div>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mute">
        {data
          ? data.bankSize === data.bookSize
            ? `All ${data.bankSize.toLocaleString("en-IN")} syllabus-mapped MCQs are loaded. Every score is saved to your account.`
            : `${data.bankSize.toLocaleString("en-IN")} MCQs are loaded. The book lists ${data.bookSize.toLocaleString("en-IN")}. Every score is saved to your account.`
          : "Every score is saved to your account."}
      </p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-bad-tint px-4 py-3 text-sm text-bad-ink">{error}</p>}
      {!data && !error && <p className="mt-6 text-sm text-mute" role="status">Loading your progress…</p>}
      {data && (
        <div className="mt-8 space-y-5">
          {portal?.announcement && (
            <div role="status" className="rounded-2xl border-2 border-gold bg-brand-tint px-5 py-4">
              <p className="text-xs font-bold uppercase tracking-[.14em] text-gold-text">Announcement</p>
              <p className="mt-1 whitespace-pre-line">{portal.announcement}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["/mock", "Mock exam", `${portal?.mockCount ?? 100} items · ${portal?.mockMinutes ?? 120} min`],
              ["/tests", "Scheduled tests", "Set by your faculty"],
              ["/mistakes", "Revise mistakes", `${data.mistakes} to revise`],
              ["/history", "History & scorecards", "Every paper you sat"],
            ].map(([href, t, sub]) => (
              <Link key={href} href={href!} className="rounded-2xl border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <p className="font-extrabold">{t}</p>
                <p className="mt-0.5 text-sm text-mute">{sub}</p>
              </Link>
            ))}
          </div>
          {portal && portal.dailyCap > 0 && (
            <p className="text-xs text-mute">Daily question limit: {portal.usedToday} of {portal.dailyCap} used today.</p>
          )}
          <GamePanel />
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl bg-header p-6 text-header-ink lg:col-span-2">
              <p className="font-mono text-[11px] tracking-widest text-gold">CONTINUE</p>
              {data.continue ? (
                <>
                  <h2 className="mt-3 font-serif text-3xl leading-tight">{data.continue.title}</h2>
                  <p className="mt-2 text-sm text-header-mute">
                    Chapter {data.continue.chapter} · {data.continue.chapterTitle}
                  </p>
                  <p className="mt-4 text-sm text-header-mute">
                    {data.continue.done} of {data.continue.items} done
                    {data.continue.accuracy !== null ? ` · ${data.continue.accuracy}% correct on your latest answers` : ""}
                  </p>
                  <Link href={`/learn?subject=${encodeURIComponent(data.continue.code)}`} className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-gold px-4 font-semibold text-gold-ink">
                    Resume subject
                  </Link>
                </>
              ) : (
                <p className="mt-3 text-header-mute">Start with any subject. Your place will be remembered.</p>
              )}
            </div>
            <div className="rounded-2xl border bg-card p-6">
              <p className="font-mono text-[11px] tracking-widest text-gold-text">WEEKLY TEST · {data.weekly.week}</p>
              <h2 className="mt-3 font-serif text-2xl leading-tight">{data.weekly.size} items · new each Monday</h2>
              <p className="mt-2 flex-1 text-sm text-mute">
                {data.weekly.submitted && data.weekly.score !== null
                  ? `This week you scored ${data.weekly.score} / ${data.weekly.total}.`
                  : "Open all week. Explanations appear after you submit."}
              </p>
              <Link href="/weekly" className="mt-4 inline-flex min-h-12 items-center rounded-xl border-2 border-ink px-4 text-sm font-semibold">
                {data.weekly.submitted ? "Review this week" : "Start this week’s set"}
              </Link>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
            <section className="flex flex-col items-center justify-center rounded-3xl border bg-card p-6 shadow-sm">
              <ScoreRing percent={data.accuracy} label="Accuracy" />
              <p className="mt-3 text-center text-sm text-mute">{data.attempted} attempts · {data.mistakes} still incorrect</p>
            </section>
            <section className="rounded-3xl border bg-card p-6 shadow-sm">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-base font-bold">Attempts by subject</h2>
                <p className="text-xs text-mute">Bar = attempted · solid = correct</p>
              </div>
              <div className="mt-4">
                <SubjectAttemptChart
                  rows={data.subjects.map((subject) => ({
                    code: subject.code,
                    title: subject.title,
                    done: subject.done,
                    correct: subject.correct,
                    total: subject.practiceItems,
                  }))}
                />
              </div>
            </section>
          </div>

          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border bg-card p-5 shadow-sm">
              <dt className="text-sm text-mute">Practised</dt>
              <dd className="mt-1 text-4xl font-extrabold tracking-tight">{data.attempted}<span className="text-base font-semibold text-mute"> / {data.bankSize}</span></dd>
            </div>
            <div className="rounded-3xl border bg-card p-5 shadow-sm">
              <dt className="text-sm text-mute">Streak</dt>
              <dd className="mt-1 text-4xl font-extrabold tracking-tight">{data.streak}<span className="text-base font-semibold text-mute"> days</span></dd>
            </div>
            <div className="rounded-3xl border bg-card p-5 shadow-sm">
              <dt className="text-sm text-mute">Still to review</dt>
              <dd className="mt-1 text-4xl font-extrabold tracking-tight">{data.mistakes}</dd>
            </div>
          </dl>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-3xl border bg-card p-6 shadow-sm">
              <h2 className="text-base font-bold">Accuracy by Bloom level</h2>
              <ul className="mt-4 space-y-3">
                {BLOOM_ORDER.map((level) => {
                  const stat = data.byBloom[level];
                  const pct = stat.total ? Math.round((stat.correct / stat.total) * 100) : 0;
                  return (
                    <li key={level} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm">
                      <span>{level}</span>
                      <Meter value={stat.total ? pct : 0} max={100} tone="left" />
                      <span className="text-end font-mono text-xs">{stat.total ? `${pct}%` : "—"}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section className="rounded-3xl border bg-card p-6 shadow-sm">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-base font-bold">Progress by subject</h2>
                <Link href="/learn" className="text-sm font-semibold text-left-ink">All subjects</Link>
              </div>
              <ul className="mt-3 max-h-80 space-y-3 overflow-auto pr-1">
                {data.subjects.map((subject) => (
                  <li key={subject.code}>
                    <Link href={`/learn?subject=${encodeURIComponent(subject.code)}`} className="block text-ink no-underline">
                      <span className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="truncate"><span className="font-mono text-xs text-mute">{subject.code}</span> {subject.title}</span>
                        <span className="font-mono text-xs text-mute">{subject.done}/{subject.practiceItems}</span>
                      </span>
                      <span className="mt-1 block"><Meter value={subject.done} max={subject.practiceItems} /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Link href="/reference" className="rounded-2xl border bg-card p-5 hover:border-ink">
              <h2 className="font-semibold">Clinic cards</h2>
              <p className="mt-1 text-sm text-mute">Degrees, tympanograms, symbols, masking and the Indian names examiners ask for.</p>
            </Link>
            <Link href="/mock" className="rounded-2xl border bg-card p-5 hover:border-ink">
              <h2 className="font-semibold">Sample mock paper</h2>
              <p className="mt-1 text-sm text-mute">
                {data.lastMock ? `Last paper ${data.lastMock.score} / ${data.lastMock.total}.` : "Timed, with a question palette. Explanations after you submit."}
              </p>
            </Link>
            <Link href="/account" className="rounded-2xl border bg-card p-5 hover:border-ink">
              <h2 className="font-semibold">Account</h2>
              <p className="mt-1 text-sm text-mute">Change your password, make a new recovery code, or log out.</p>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
