"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ITEMS } from "@/lib/bank";
import { accuracyOf, bloomStats, mockPaper, subjectStats, weekLabel, weeklyItems } from "@/lib/study";
import { Runner } from "./runner";
import { useAccount } from "./use-account";

export function MockDesk() {
  const [paper, setPaper] = useState<ReturnType<typeof mockPaper> | null>(null);
  const minutes = paper ? Math.max(8, paper.length) : 0;
  if (paper) {
    return (
      <Runner
        title="Sample paper"
        items={paper}
        mode="mock"
        timed
        minutes={minutes}
        onExit={() => setPaper(null)}
        exitLabel="Back to the mock desk"
      />
    );
  }
  const count = Math.min(20, ITEMS.length);
  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-left-ink">Mock Praxis exam</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Sample paper</h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        {count} items, one minute each, at least {minutesFor(count)} minutes on the clock.
        The timer runs continuously and submits the paper when time is up. You can move between items and flag any you want to revisit.
        Answers and explanations appear only after you submit. A full entrance paper needs the complete bank; this one uses the reviewed sample, spread across subjects.
      </p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-ink">
        <li>{count} items</li>
        <li>{minutesFor(count)} minutes</li>
        <li>Subject-wise score at the end</li>
      </ul>
      <Button className="mt-6" onClick={() => setPaper(mockPaper())}>Start the paper</Button>
    </div>
  );
}

function minutesFor(count: number) {
  return Math.max(8, count);
}

export function WeeklyDesk() {
  const items = useMemo(() => weeklyItems(), []);
  const week = weekLabel();
  const [started, setStarted] = useState(false);
  if (started) {
    return (
      <Runner
        title={`Weekly test · ${week.key}`}
        items={items}
        mode="weekly"
        onExit={() => setStarted(false)}
        exitLabel="Back"
      />
    );
  }
  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-left-ink">Weekly test · {week.key}</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">{week.range}</h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        A new set is drawn every Monday and stays the same until Sunday night. This week has {items.length} sample items.
        You see the explanation as you go. The published plan is a 50-item Monday quiz once the full bank is loaded.
      </p>
      <Button className="mt-6" onClick={() => setStarted(true)}>Start this week</Button>
    </div>
  );
}

export function ProgressDesk() {
  const { account, progress } = useAccount();
  if (!account) return null;
  const accuracy = accuracyOf(progress);
  const subjects = subjectStats(progress);
  return (
    <div>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Your progress</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
        Saved for {account.name}
        {account.institution ? ` · ${account.institution}` : ""} · {account.stage}. This record lives in this browser.
      </p>
      <p className="mt-4 text-2xl font-semibold">{accuracy === null ? "No items attempted yet" : `${accuracy}% on the latest answer for each item`}</p>

      <h2 className="mt-8 text-lg font-semibold">By Bloom level</h2>
      <ul className="mt-3 space-y-2">
        {bloomStats(progress).map((row) => (
          <li key={row.bloom} className="flex justify-between rounded-xl border bg-card px-4 py-3 text-sm">
            <span>{row.bloom}</span>
            <span className="text-mute">{row.total ? `${row.correct}/${row.total} · ${row.pct}%` : "Not attempted"}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-lg font-semibold">By subject</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {subjects.map((subject) => (
          <li key={subject.code} className="rounded-xl border bg-card px-4 py-3 text-sm">
            <p className="font-semibold">{subject.code} · {subject.title}</p>
            <p className="mt-1 text-mute">
              {subject.done}/{subject.sample} sample items
              {subject.pct === null ? "" : ` · ${subject.pct}% correct`}
            </p>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-lg font-semibold">Sittings</h2>
      {progress.sessions.length ? (
        <ul className="mt-3 space-y-2">
          {progress.sessions.map((session) => (
            <li key={session.id} className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border bg-card px-4 py-3 text-sm">
              <span className="font-semibold">{session.title}</span>
              <span className="text-mute">
                {session.correct}/{session.total}
                {session.skipped ? ` · ${session.skipped} unanswered` : ""} · {new Date(session.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-mute">Finish a practice set, weekly test or mock paper and it will be listed here.</p>
      )}

      <h2 className="mt-8 text-lg font-semibold">Concerns you flagged</h2>
      {progress.concerns.length ? (
        <ul className="mt-3 space-y-2">
          {progress.concerns.map((concern) => {
            const item = ITEMS.find((entry) => entry.id === concern.itemId);
            return (
              <li key={`${concern.itemId}-${concern.at}`} className="rounded-xl border bg-card px-4 py-3 text-sm">
                <p className="font-semibold">{item ? `${item.code} · ${item.chapterTitle}` : concern.itemId}</p>
                <p className="mt-1 text-mute">{concern.note || "No note added."}</p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-mute">If an item looks wrong, use “Report a concern” after the explanation. It is stored here, not sent to a server.</p>
      )}
      <Button asChild variant="outline" className="mt-6"><Link href="/study">Back to the study desk</Link></Button>
    </div>
  );
}
