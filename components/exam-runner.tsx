"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { QuestionCard } from "@/components/question-card";
import { ScoreRing } from "@/components/usage-graphics";
import { ApiError, api } from "@/lib/client";
import type { PaperView } from "@/lib/types";
import { cn } from "@/lib/utils";
import { confetti, playSound, recordPaper } from "@/lib/game";

function clock(seconds: number): string {
  const safe = Math.max(0, seconds);
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

export function ExamRunner({
  paper,
  onPaper,
  submitPath,
  onRetake,
}: {
  paper: PaperView;
  onPaper: (paper: PaperView) => void;
  submitPath: string;
  onRetake?: () => void;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const item of paper.review) {
      if (typeof item.selected === "number") initial[item.questionId] = item.selected;
    }
    return initial;
  });
  const [left, setLeft] = useState(paper.remainingSec);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const question = paper.questions[index];
  const answered = Object.keys(answers).length;
  const skipped = paper.questions.length - answered;

  const timed = paper.timeLimitSec !== null && !paper.submitted;
  // Celebrate a high score once, when a paper is submitted in this session.
  const celebrated = useRef(paper.submitted);
  useEffect(() => {
    if (!paper.submitted || celebrated.current) return;
    celebrated.current = true;
    const pctScore = paper.total ? ((paper.score ?? 0) / paper.total) * 100 : 0;
    const result = recordPaper(paper.score ?? 0, paper.total);
    if (pctScore >= 80 || result.levelUp || result.newBadges.length) {
      confetti(140);
      playSound("level");
    }
  }, [paper.submitted, paper.score, paper.total]);
  useEffect(() => {
    if (!timed) return;
    const timer = window.setInterval(() => {
      setLeft((value) => (value === null ? null : Math.max(0, value - 1)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timed]);

  const submitRef = useRef<(auto?: boolean) => Promise<void>>(async () => {});
  useEffect(() => {
    if (left === 0 && !paper.submitted) void submitRef.current(true);
  }, [left, paper.submitted]);

  async function save(next: Record<string, number>) {
    try {
      const data = await api<{ paper: PaperView; expired?: boolean }>("/api/mock/save", {
        method: "POST",
        body: JSON.stringify({ paperId: paper.id, answers: next }),
      });
      if (data.expired || data.paper.submitted) onPaper(data.paper);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The answer could not be saved. Check your connection.");
    }
  }

  function choose(selected: number) {
    if (!question || paper.submitted) return;
    const next = { ...answers, [question.id]: selected };
    setAnswers(next);
    void save(next);
  }

  async function submit(auto = false) {
    if (pending || paper.submitted) return;
    setPending(true);
    setError(null);
    try {
      const data = await api<{ paper: PaperView }>(submitPath, {
        method: "POST",
        body: JSON.stringify({ paperId: paper.id, answers }),
      });
      onPaper(data.paper);
      setConfirming(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : auto ? "Time is up, but the paper could not be submitted. Try again." : "The paper could not be submitted.");
    } finally {
      setPending(false);
    }
  }
  submitRef.current = submit;

  if (paper.submitted) {
    const score = paper.score ?? 0;
    const pct = paper.total ? Math.round((score / paper.total) * 100) : 0;
    return (
      <div className="container py-8 pb-28">
        <div className="grid items-center gap-6 rounded-3xl bg-header p-6 text-header-ink sm:grid-cols-[auto_1fr] sm:p-8">
          <ScoreRing percent={pct} label="Score" onDark />
          <div className="grid gap-4 sm:grid-cols-3">
            <div><p className="text-xs font-bold uppercase tracking-wider text-gold">Result</p><p className="mt-1 text-4xl font-extrabold">{score} / {paper.total}</p></div>
            <div><p className="text-xs font-bold uppercase tracking-wider text-gold">Time</p><p className="mt-1 text-4xl font-extrabold">{paper.timeUsedSec !== null ? clock(paper.timeUsedSec) : "—"}</p></div>
            <div><p className="text-xs font-bold uppercase tracking-wider text-gold">Unanswered</p><p className="mt-1 text-4xl font-extrabold">{paper.review.filter((item) => item.selected === null).length}</p></div>
          </div>
        </div>
        <h2 className="mt-8 text-lg font-semibold">Review</h2>
        <ul className="mt-3 space-y-3">
          {paper.questions.map((item, itemIndex) => {
            const review = paper.review.find((entry) => entry.questionId === item.id);
            const ok = review?.correct === true;
            const blank = review?.selected === null || review?.selected === undefined;
            return (
              <li key={item.id} className="rounded-2xl border bg-card p-4">
                <p className="text-sm font-semibold">{itemIndex + 1}. {item.stem}</p>
                <p className={cn("mt-2 text-sm", blank ? "text-mute" : ok ? "text-ok-ink" : "text-bad-ink")}>
                  {blank ? "Not answered" : `Your answer: ${item.options[review?.selected ?? 0]}`}
                </p>
                {typeof review?.answer === "number" && (
                  <p className="mt-1 text-sm text-ok-ink">Correct: {item.options[review.answer]}</p>
                )}
                {review?.why && <p className="mt-2 text-sm leading-relaxed text-mute">{review.why}</p>}
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          {onRetake && (
            <button type="button" className="min-h-11 rounded-xl bg-ink px-4 font-semibold text-background" onClick={onRetake}>
              Take another paper
            </button>
          )}
          <button type="button" className="min-h-11 rounded-xl border px-4 font-semibold" onClick={() => router.push("/dashboard")}>
            Back to dashboard
          </button>
          <button type="button" className="arcade-press-sm min-h-11 rounded-xl bg-gold px-4 font-extrabold text-gold-ink [--sh:#B88A00]" onClick={() => router.push(`/report?test=${encodeURIComponent(paper.id)}`)}>
            Download PDF report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 pb-28">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-sm text-mute">Item {index + 1} of {paper.questions.length}</p>
            {left !== null && (
              <p className={cn("rounded-lg px-3 py-1 font-mono text-lg", left < 60 ? "bg-gold text-gold-ink" : "bg-muted")} aria-live="polite">
                {clock(left)}
              </p>
            )}
          </div>
          {question && (
            <div className="mt-4">
              <QuestionCard question={question} selected={answers[question.id] ?? null} revealed={false} onSelect={choose} />
            </div>
          )}
          <div className="mt-4 flex flex-wrap justify-between gap-2">
            <button type="button" className="min-h-11 rounded-xl border px-4 text-sm" onClick={() => setIndex((value) => Math.max(0, value - 1))}>← Previous</button>
            <button type="button" className="min-h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-background" onClick={() => setIndex((value) => Math.min(paper.questions.length - 1, value + 1))}>Next →</button>
          </div>
        </div>
        <aside className="rounded-2xl border bg-card p-4">
          <p className="text-sm font-semibold">Question palette</p>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {paper.questions.map((item, itemIndex) => {
              const has = typeof answers[item.id] === "number";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(itemIndex)}
                  className={cn(
                    "h-11 rounded-lg border font-mono text-sm",
                    has ? "border-brand bg-brand text-brand-ink" : "border-mute/60",
                    itemIndex === index && "ring-2 ring-ink ring-offset-2 ring-offset-background"
                  )}
                >
                  {itemIndex + 1}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-mute">Answered {answered} · Unanswered {skipped}</p>
          {confirming ? (
            <div className="mt-4 space-y-2">
              <p className="text-sm">Submit now? Unanswered items are marked wrong.</p>
              <button type="button" disabled={pending} className="min-h-12 w-full rounded-xl bg-brand font-semibold text-brand-ink" onClick={() => void submit(false)}>Submit paper</button>
              <button type="button" className="min-h-11 w-full rounded-xl border" onClick={() => setConfirming(false)}>Keep working</button>
            </div>
          ) : (
            <button type="button" className="mt-4 min-h-12 w-full rounded-xl bg-brand font-semibold text-brand-ink" onClick={() => setConfirming(true)}>
              Submit paper
            </button>
          )}
          {error && <p role="alert" className="mt-3 text-sm">{error}</p>}
        </aside>
      </div>
    </div>
  );
}
