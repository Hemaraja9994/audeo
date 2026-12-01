"use client";

import Link from "next/link";
import { ITEMS } from "@/lib/bank";
import { SUBJECTS, TOTAL_MCQS, subjectSlug } from "@/lib/subjects";
import {
  accuracyOf,
  attemptedCount,
  bloomStats,
  lastAttempt,
  mistakeItems,
  streakOf,
  subjectOf,
  subjectStats,
  weakestBloom,
  weekLabel,
} from "@/lib/study";
import { Button } from "@/components/ui/button";
import { useAccount } from "./use-account";

export function Dashboard() {
  const { account, progress } = useAccount();
  if (!account) return null;
  const first = account.name.split(" ")[0];
  const attempted = attemptedCount(progress);
  const accuracy = accuracyOf(progress);
  const streak = streakOf(progress);
  const mistakes = mistakeItems(progress);
  const last = lastAttempt(progress);
  const lastItem = last ? ITEMS.find((item) => item.id === last.itemId) : undefined;
  const lastSubject = lastItem ? subjectOf(lastItem.code) : undefined;
  const weak = weakestBloom(progress);
  const today = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  const week = weekLabel();
  const continueHref = lastSubject ? `/learn/${subjectSlug(lastSubject.code)}` : `/learn/${subjectSlug(SUBJECTS[0].code)}`;

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-left-ink">{today}</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Welcome back, {first}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
          This desk holds a reviewed sample of {ITEMS.length} items, at least one from each of the 14 subjects.
          The book has {TOTAL_MCQS.toLocaleString("en-IN")}. Scores, mistakes and concerns stay on this device.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-2xl border bg-card p-5 shadow-sm lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-mute">Continue</p>
          <h2 className="mt-2 text-xl font-semibold">
            {lastSubject ? lastSubject.title : "Start with the first subject"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-mute">
            {lastSubject
              ? `${lastSubject.code} · ${lastItem?.chapterTitle ?? "Sample chapter"}. Pick up the sample items for this subject.`
              : "Work through a short chapter, then check the explanation and the source before you move on."}
          </p>
          <Button asChild className="mt-4">
            <Link href={continueHref}>{lastSubject ? "Resume subject" : "Start learning"}</Link>
          </Button>
        </article>
        <article className="rounded-2xl border bg-right-tint p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-right-ink">This week · {week.key}</p>
          <h2 className="mt-2 text-xl font-semibold">Weekly set</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/80">{week.range}. A new mix opens each Monday.</p>
          <Button asChild variant="outline" className="mt-4 bg-card">
            <Link href="/weekly">Open this week</Link>
          </Button>
        </article>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border bg-card p-4 text-center">
          <dt className="text-xs font-semibold uppercase tracking-wide text-mute">Attempted</dt>
          <dd className="mt-1 text-2xl font-semibold text-right-ink">{attempted}</dd>
        </div>
        <div className="rounded-2xl border bg-card p-4 text-center">
          <dt className="text-xs font-semibold uppercase tracking-wide text-mute">Accuracy</dt>
          <dd className="mt-1 text-2xl font-semibold text-left-ink">{accuracy === null ? "—" : `${accuracy}%`}</dd>
        </div>
        <div className="rounded-2xl border bg-card p-4 text-center">
          <dt className="text-xs font-semibold uppercase tracking-wide text-mute">Streak</dt>
          <dd className="mt-1 text-2xl font-semibold">{streak} {streak === 1 ? "day" : "days"}</dd>
        </div>
      </dl>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5" aria-labelledby="bloom-title">
          <h2 id="bloom-title" className="text-lg font-semibold">Accuracy by Bloom level</h2>
          {weak ? (
            <p className="mt-2 text-sm text-mute">
              {weak.bloom} is the weakest so far ({weak.pct}%). A custom set can focus on it.
            </p>
          ) : (
            <p className="mt-2 text-sm text-mute">Answer a few items and this will show which kind of question needs more work.</p>
          )}
          <ul className="mt-4 space-y-3">
            {bloomStats(progress).map((row) => (
              <li key={row.bloom}>
                <div className="flex justify-between text-sm">
                  <span>{row.bloom}</span>
                  <span className="text-mute">{row.total ? `${row.pct}%` : "—"}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-muted">
                  <div className="h-2 rounded-full bg-left" style={{ width: `${row.pct}%` }} />
                </div>
              </li>
            ))}
          </ul>
          {weak ? (
            <Button asChild variant="secondary" className="mt-4">
              <Link href={`/practice?bloom=${encodeURIComponent(weak.bloom)}`}>Practise {weak.bloom}</Link>
            </Button>
          ) : null}
        </section>

        <section className="rounded-2xl border bg-card p-5" aria-labelledby="mistake-title">
          <h2 id="mistake-title" className="text-lg font-semibold">Past mistakes</h2>
          <p className="mt-2 text-sm leading-relaxed text-mute">
            {mistakes.length
              ? `${mistakes.length} ${mistakes.length === 1 ? "item is" : "items are"} still incorrect. A later correct answer removes it from this list.`
              : "Nothing here yet. Incorrect items will wait here until you get them right."}
          </p>
          {mistakes.length ? (
            <Button asChild className="mt-4" variant="outline">
              <Link href="/practice?mistakes=1">Practise past mistakes</Link>
            </Button>
          ) : null}
          <h3 className="mt-6 text-sm font-semibold">Recent sittings</h3>
          {progress.sessions.length ? (
            <ul className="mt-2 space-y-2 text-sm">
              {progress.sessions.slice(0, 4).map((session) => (
                <li key={session.id} className="flex justify-between gap-3 border-b py-2">
                  <span>{session.title}</span>
                  <span className="shrink-0 text-mute">{session.correct}/{session.total}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-mute">No saved sitting yet.</p>
          )}
          <Link href="/progress" className="mt-3 inline-block text-sm font-semibold text-left-ink underline-offset-4 hover:underline">
            Full progress
          </Link>
        </section>
      </div>

      <section aria-labelledby="subject-progress">
        <h2 id="subject-progress" className="text-lg font-semibold">Sample progress by subject</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {subjectStats(progress).map((subject) => (
            <li key={subject.code}>
              <Link href={`/learn/${subjectSlug(subject.code)}`} className="block rounded-xl border bg-card p-4 hover:border-left">
                <p className="text-xs font-semibold uppercase tracking-wide text-mute">
                  {subject.code} · Semester {subject.semester}
                </p>
                <p className="mt-1 font-semibold">{subject.title}</p>
                <p className="mt-2 text-sm text-mute">
                  {subject.done}/{subject.sample} sample items
                  {subject.pct === null ? "" : ` · ${subject.pct}% correct`}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
