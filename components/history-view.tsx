"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/client";
import type { HistoryItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const KIND_FILTERS = [
  ["all", "All"],
  ["exam", "Mock & tests"],
  ["practice", "Practice & quizzes"],
] as const;

function when(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function clock(sec: number | null): string {
  if (sec === null) return "—";
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

export function HistoryView() {
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof KIND_FILTERS)[number][0]>("all");

  useEffect(() => {
    api<{ items: HistoryItem[] }>("/api/history")
      .then((d) => setItems(d.items))
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "History could not be loaded."));
  }, []);

  const exam = (k: string) => k === "mock" || k === "weekly" || k === "test";
  const shown = (items ?? []).filter((i) => filter === "all" || (filter === "exam" ? exam(i.kind) : !exam(i.kind)));

  return (
    <div className="container py-8 pb-24">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-gold-text">History</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight">Every paper you have taken</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        {KIND_FILTERS.map(([k, label]) => (
          <button key={k} type="button" onClick={() => setFilter(k)} aria-pressed={filter === k} className={cn("rounded-full border px-3.5 py-2 text-sm font-semibold", filter === k ? "border-brand bg-brand text-brand-ink" : "bg-card")}>
            {label}
          </button>
        ))}
        <Link href="/report" className="ml-auto rounded-full bg-gold px-4 py-2 text-sm font-extrabold text-gold-ink">Download PDF report</Link>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-bad-ink">{error}</p>}
      {!items && !error && <p className="mt-6 text-sm text-mute" role="status">Loading…</p>}
      {items && shown.length === 0 && <p className="mt-6 text-mute">Nothing here yet. Start with a <Link href="/mock" className="underline">mock exam</Link> or <Link href="/practice" className="underline">practice</Link>.</p>}
      {shown.length > 0 && (
        <div className="mt-5 overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-muted text-[11px] uppercase tracking-wider text-mute">
              <tr>
                <th className="px-4 py-2.5 text-start">Paper</th>
                <th className="px-4 py-2.5 text-start">Started</th>
                <th className="px-4 py-2.5 text-end">Score</th>
                <th className="px-4 py-2.5 text-end">%</th>
                <th className="px-4 py-2.5 text-end">Time</th>
                <th className="px-4 py-2.5 text-end">Open</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((i) => {
                const pct = i.marks !== null && i.total ? Math.round((Math.max(0, i.marks) / i.total) * 100) : null;
                return (
                  <tr key={i.id} className="border-t">
                    <td className="px-4 py-2.5 font-semibold">{i.label}</td>
                    <td className="px-4 py-2.5 text-mute">{when(i.startedAt)}</td>
                    <td className="px-4 py-2.5 text-end tabular-nums">
                      {!i.submittedAt ? <span className="text-mute">In progress</span> : !i.released ? <span className="text-mute">Awaiting release</span> : `${i.marks ?? i.score} / ${i.total}`}
                    </td>
                    <td className={cn("px-4 py-2.5 text-end font-bold tabular-nums", pct === null ? "" : pct >= 75 ? "text-ok-ink" : pct >= 50 ? "text-gold-text" : "text-bad-ink")}>{pct === null || !i.submittedAt ? "—" : `${pct}%`}</td>
                    <td className="px-4 py-2.5 text-end tabular-nums">{clock(i.timeUsedSec)}</td>
                    <td className="px-4 py-2.5 text-end">
                      {exam(i.kind) && i.submittedAt && i.released ? (
                        <Link href={`/scorecard?id=${i.id}`} className="font-semibold text-left-ink underline">Scorecard</Link>
                      ) : i.kind === "mock" && !i.submittedAt ? (
                        <Link href="/mock" className="font-semibold text-left-ink underline">Resume</Link>
                      ) : i.kind === "test" && !i.submittedAt ? (
                        <Link href="/tests" className="font-semibold text-left-ink underline">Resume</Link>
                      ) : (
                        <span className="text-mute">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
