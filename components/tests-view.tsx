"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarClock, KeyRound } from "lucide-react";
import { ExamRunner } from "@/components/exam-runner";
import { ApiError, api } from "@/lib/client";
import type { PaperView, StudentTest } from "@/lib/types";
import { cn } from "@/lib/utils";

function when(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** Tests scheduled by coordinators: one attempt inside a time window, optional access code. */
export function TestsView() {
  const [items, setItems] = useState<StudentTest[] | null>(null);
  const [paper, setPaper] = useState<PaperView | null>(null);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const load = () =>
    api<{ items: StudentTest[] }>("/api/tests")
      .then((d) => setItems(d.items))
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "Tests could not be loaded."));
  useEffect(() => {
    void load();
  }, []);

  async function open(t: StudentTest) {
    setPending(t.id);
    setError(null);
    try {
      const d = await api<{ paper: PaperView }>("/api/tests/start", { method: "POST", body: JSON.stringify({ testId: t.id, code: codes[t.id] ?? "" }) });
      setPaper(d.paper);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The test could not be opened.");
    } finally {
      setPending(null);
    }
  }

  if (paper) return <ExamRunner paper={paper} onPaper={setPaper} savePath="/api/tests/save" submitPath="/api/tests/submit" />;

  return (
    <div className="container max-w-4xl py-8 pb-24">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-gold-text">Scheduled tests</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight">Tests set by your faculty</h1>
      <p className="mt-2 text-mute">Each test opens at a set time and allows one attempt. Scores and the answer key appear when your coordinator releases them.
        For self-practice there is also the automatic <Link href="/weekly" className="font-semibold text-left-ink underline">weekly set</Link>.</p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-bad-tint px-4 py-3 text-sm text-bad-ink">{error}</p>}
      {!items && !error && <p className="mt-6 text-sm text-mute" role="status">Loading…</p>}
      {items && items.length === 0 && <p className="mt-6 rounded-2xl border bg-card p-5 text-mute">No tests are scheduled right now.</p>}
      <ul className="mt-6 grid gap-4">
        {items?.map((t) => (
          <li key={t.id} className="rounded-3xl border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider", t.state === "open" ? "bg-ok-tint text-ok-ink" : t.state === "upcoming" ? "bg-brand-tint text-ink" : "bg-muted text-mute")}>
                  {t.state === "open" ? "Open now" : t.state === "upcoming" ? "Upcoming" : "Closed"}
                </span>
                <h2 className="mt-2 text-xl font-extrabold">{t.title}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-mute"><CalendarClock className="h-4 w-4" aria-hidden="true" /> {when(t.opensAt)} → {when(t.closesAt)}</p>
                <p className="mt-1 text-sm text-mute">{t.size} items · {t.minutes} minutes{t.negative ? ` · −${t.negative} per wrong` : ""}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                {t.submitted ? (
                  t.released ? (
                    <Link href={`/scorecard?id=${t.paperId}`} className="rounded-xl bg-gold px-4 py-2.5 font-extrabold text-gold-ink">View scorecard</Link>
                  ) : (
                    <span className="rounded-xl bg-muted px-4 py-2.5 text-sm font-semibold">Submitted · awaiting results</span>
                  )
                ) : t.state === "open" ? (
                  <>
                    {t.needsCode && !t.paperId && (
                      <label className="flex items-center gap-2 text-sm">
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        <input
                          value={codes[t.id] ?? ""}
                          onChange={(e) => setCodes({ ...codes, [t.id]: e.target.value })}
                          placeholder="Access code"
                          className="h-10 w-36 rounded-lg border bg-muted px-2"
                          aria-label="Access code"
                        />
                      </label>
                    )}
                    <button type="button" disabled={pending === t.id} onClick={() => void open(t)} className="min-h-11 rounded-xl bg-brand px-5 font-semibold text-brand-ink disabled:opacity-50">
                      {t.paperId ? "Resume test" : "Start test"}
                    </button>
                  </>
                ) : (
                  <span className="text-sm text-mute">{t.state === "upcoming" ? "Not open yet" : "Missed"}</span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
