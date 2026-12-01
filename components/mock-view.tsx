"use client";

import { useState } from "react";
import { ExamRunner } from "@/components/exam-runner";
import { ApiError, api } from "@/lib/client";
import { MOCK_SECONDS_PER_ITEM, MOCK_SIZE } from "@/lib/study";
import type { PaperView } from "@/lib/types";

export function MockView() {
  const [paper, setPaper] = useState<PaperView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function start(fresh: boolean) {
    setPending(true);
    setError(null);
    try {
      const data = await api<{ paper: PaperView }>("/api/mock/start", {
        method: "POST",
        body: JSON.stringify({ fresh }),
      });
      setPaper(data.paper);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The paper could not be started.");
    } finally {
      setPending(false);
    }
  }

  if (paper) {
    return (
      <ExamRunner
        paper={paper}
        onPaper={setPaper}
        submitPath="/api/mock/submit"
        onRetake={paper.submitted ? () => void start(true) : undefined}
      />
    );
  }

  return (
    <div className="container max-w-2xl py-8 pb-28">
      <p className="font-mono text-xs tracking-widest text-right-ink">MOCK PRAXIS EXAM</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">Sample paper</h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        {MOCK_SIZE} items, one minute each, drawn across subjects. A full entrance paper is longer. This one trains the same habits: a running clock, free movement, and explanations only after you submit.
      </p>
      <dl className="mt-6 grid grid-cols-3 border-y py-4">
        <div><dt className="font-serif text-3xl">{MOCK_SIZE}</dt><dd className="text-sm text-mute">items</dd></div>
        <div><dt className="font-serif text-3xl">{Math.round((MOCK_SIZE * MOCK_SECONDS_PER_ITEM) / 60)}</dt><dd className="text-sm text-mute">minutes</dd></div>
        <div><dt className="font-serif text-3xl">1</dt><dd className="text-sm text-mute">mark each</dd></div>
      </dl>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed">
        <li>The timer runs continuously. The paper submits itself when time is up.</li>
        <li>Move freely between items. Unanswered items score zero.</li>
        <li>Answers and explanations are shown only after you submit.</li>
      </ul>
      {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
      <button type="button" disabled={pending} className="mt-6 min-h-12 rounded-xl bg-right px-5 font-semibold text-white disabled:opacity-50" onClick={() => void start(false)}>
        Start the paper
      </button>
    </div>
  );
}
