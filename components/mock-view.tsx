"use client";

import Link from "next/link";
import { useState } from "react";
import { Timer, Zap } from "lucide-react";
import { ExamRunner } from "@/components/exam-runner";
import { ApiError, api } from "@/lib/client";
import { usePortal } from "@/lib/portal";
import { MOCK_SECONDS_PER_ITEM, MOCK_SIZE } from "@/lib/study";
import type { PaperView } from "@/lib/types";

export function MockView() {
  const portal = usePortal();
  const [paper, setPaper] = useState<PaperView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [quick, setQuick] = useState(false);

  async function start(fresh: boolean, quickPaper = quick) {
    setPending(true);
    setError(null);
    setQuick(quickPaper);
    try {
      const data = await api<{ paper: PaperView }>("/api/mock/start", {
        method: "POST",
        body: JSON.stringify({ fresh, quick: quickPaper }),
      });
      setPaper(data.paper);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The paper could not be started.");
    } finally {
      setPending(false);
    }
  }

  if (paper) {
    return <ExamRunner paper={paper} onPaper={setPaper} submitPath="/api/mock/submit" onRetake={paper.submitted ? () => void start(true) : undefined} />;
  }

  const count = portal?.mockCount ?? 100;
  const minutes = portal?.mockMinutes ?? 120;
  const negative = portal?.mockNegative ?? 0;

  return (
    <div className="container max-w-4xl py-8 pb-28">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-gold-text">Mock Praxis exam</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight">Sit a timed paper</h1>
      <p className="mt-2 max-w-2xl text-mute">
        Items are drawn from every subject in proportion to the question bank, the way an entrance paper is set.
        Answers, explanations and a subject-wise analysis appear after you submit.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border-2 border-brand bg-card p-6 shadow-sm">
          <span className="inline-grid h-11 w-11 place-items-center rounded-2xl bg-gold text-gold-ink"><Timer className="h-5 w-5" aria-hidden="true" /></span>
          <h2 className="mt-4 text-xl font-extrabold">Full mock exam</h2>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-muted p-3"><dt className="text-2xl font-extrabold">{count}</dt><dd className="text-xs text-mute">items</dd></div>
            <div className="rounded-xl bg-muted p-3"><dt className="text-2xl font-extrabold">{minutes}</dt><dd className="text-xs text-mute">minutes</dd></div>
            <div className="rounded-xl bg-muted p-3"><dt className="text-2xl font-extrabold">{negative ? `−${negative}` : "0"}</dt><dd className="text-xs text-mute">per wrong</dd></div>
          </dl>
          <button type="button" disabled={pending} className="mt-5 min-h-12 w-full rounded-xl bg-brand px-5 font-semibold text-brand-ink disabled:opacity-50" onClick={() => void start(false, false)}>
            Start full paper
          </button>
        </section>
        <section className="rounded-3xl border bg-card p-6 shadow-sm">
          <span className="inline-grid h-11 w-11 place-items-center rounded-2xl bg-brand-tint text-ink"><Zap className="h-5 w-5" aria-hidden="true" /></span>
          <h2 className="mt-4 text-xl font-extrabold">Quick paper</h2>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-muted p-3"><dt className="text-2xl font-extrabold">{MOCK_SIZE}</dt><dd className="text-xs text-mute">items</dd></div>
            <div className="rounded-xl bg-muted p-3"><dt className="text-2xl font-extrabold">{Math.round((MOCK_SIZE * MOCK_SECONDS_PER_ITEM) / 60)}</dt><dd className="text-xs text-mute">minutes</dd></div>
            <div className="rounded-xl bg-muted p-3"><dt className="text-2xl font-extrabold">0</dt><dd className="text-xs text-mute">per wrong</dd></div>
          </dl>
          <button type="button" disabled={pending} className="mt-5 min-h-12 w-full rounded-xl border-2 border-ink px-5 font-semibold disabled:opacity-50" onClick={() => void start(false, true)}>
            Start quick paper
          </button>
        </section>
      </div>

      <ul className="mt-6 list-disc space-y-2 pl-5 text-sm leading-relaxed">
        <li>The timer runs continuously and the paper submits itself when time is up. Your answers are saved as you go, so you can resume after a dropped connection.</li>
        <li>Move freely with the question palette and mark items for review. Unanswered items score zero{negative ? `; each wrong answer in the full paper costs ${negative} mark` : ""}.</li>
        <li>Copying, right-click and printing are switched off during the paper. Your email is shown faintly on the questions.</li>
        <li>After submitting, download a <b>scorecard PDF</b> with a QR code your teacher can scan to check it is genuine. All your papers are in <Link href="/history" className="font-semibold text-left-ink underline">History</Link>.</li>
      </ul>
      {portal && portal.dailyCap > 0 && (
        <p className="mt-3 text-xs text-mute">Today you have opened {portal.usedToday} of your {portal.dailyCap} daily questions.</p>
      )}
      {error && <p role="alert" className="mt-4 rounded-xl bg-bad-tint px-4 py-3 text-sm text-bad-ink">{error}</p>}
    </div>
  );
}
