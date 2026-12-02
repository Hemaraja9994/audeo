"use client";

import { useEffect, useState } from "react";
import { ExamRunner } from "@/components/exam-runner";
import { ApiError, api } from "@/lib/client";
import type { PaperView } from "@/lib/types";

type Weekly = {
  week: string;
  size: number;
  started: boolean;
  submitted: boolean;
  paper?: PaperView;
};

export function WeeklyView() {
  const [state, setState] = useState<Weekly | null>(null);
  const [paper, setPaper] = useState<PaperView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<Weekly>("/api/weekly")
      .then((data) => {
        if (cancelled) return;
        setState(data);
        if (data.paper) setPaper(data.paper);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "This week’s test could not be loaded.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function start() {
    setPending(true);
    setError(null);
    try {
      const data = await api<{ paper: PaperView }>("/api/weekly/start", { method: "POST", body: "{}" });
      setPaper(data.paper);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "This week’s set could not be started.");
    } finally {
      setPending(false);
    }
  }

  if (paper) return <ExamRunner paper={paper} onPaper={setPaper} submitPath="/api/weekly/submit" />;
  if (!state && !error) return <p className="container py-10 text-sm text-mute">Loading this week’s set…</p>;

  return (
    <div className="container max-w-2xl py-8 pb-28">
      <p className="font-mono text-xs tracking-widest text-gold-text">WEEKLY TEST · {state?.week}</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">This week’s {state?.size ?? 10} items</h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        A fresh set is chosen every Monday and stays the same until the next Monday. There is no clock. Explanations appear after you submit, and the score is saved to your account.
      </p>
      {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
      <button type="button" disabled={pending} className="mt-6 min-h-12 rounded-xl bg-brand px-5 font-semibold text-brand-ink disabled:opacity-50" onClick={() => void start()}>
        {state?.started ? "Continue" : "Start this week"}
      </button>
    </div>
  );
}
