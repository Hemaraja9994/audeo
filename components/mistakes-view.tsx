"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ProtectedPaper } from "@/components/protected-paper";
import { ApiError, api } from "@/lib/client";
import { SUBJECTS } from "@/lib/subjects";
import type { MistakeItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"] as const;

/** Items whose latest answer was wrong, with the right answer and explanation, grouped by subject. */
export function MistakesView() {
  const [data, setData] = useState<{ total: number; items: MistakeItem[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());

  useEffect(() => {
    api<{ total: number; items: MistakeItem[] }>("/api/mistakes")
      .then(setData)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "Your mistakes could not be loaded."));
  }, []);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const i of data?.items ?? []) m.set(i.code, (m.get(i.code) ?? 0) + 1);
    return m;
  }, [data]);
  const shown = (data?.items ?? []).filter((i) => !code || i.code === code);

  return (
    <div className="container max-w-4xl py-8 pb-24">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-gold-text">Revise my mistakes</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight">Items you have not got right yet</h1>
      <p className="mt-2 text-mute">Read each item and its explanation. When you are ready, drill them again; an item leaves this list once you answer it correctly.</p>
      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-header px-5 py-4 text-header-ink">
        <p><span className="text-3xl font-extrabold">{data?.total ?? "…"}</span> <span className="text-sm text-header-mute">items to revise</span></p>
        <Link href="/practice?mistakes=1" className="ml-auto rounded-xl bg-gold px-4 py-2.5 font-extrabold text-gold-ink">Practise these now</Link>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-bad-ink">{error}</p>}
      {data && data.total === 0 && <p className="mt-6 rounded-2xl border bg-card p-5 text-mute">No mistakes to revise. Keep practising and they will appear here.</p>}
      {data && data.total > 0 && (
        <>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={() => setCode("")} className={cn("rounded-full border px-3 py-1.5 text-sm", !code ? "border-brand bg-brand text-brand-ink" : "bg-card")}>All ({data.total})</button>
            {SUBJECTS.filter((s) => counts.get(s.code)).map((s) => (
              <button key={s.code} type="button" onClick={() => setCode(s.code)} title={s.title} className={cn("rounded-full border px-3 py-1.5 text-sm", code === s.code ? "border-brand bg-brand text-brand-ink" : "bg-card")}>
                {s.code} ({counts.get(s.code)})
              </button>
            ))}
          </div>
          <ProtectedPaper>
            <ol className="mt-5 space-y-3">
              {shown.map((i) => {
                const isOpen = open.has(i.id);
                return (
                  <li key={i.id} className="rounded-2xl border bg-card p-4">
                    <p className="font-mono text-[11px] text-mute">{i.code} · {i.subject} · Ch {i.chapter} {i.chapterTitle}</p>
                    <p className="mt-1 font-semibold leading-snug">{i.stem}</p>
                    <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                      {i.options.map((o, k) => (
                        <li key={k} className={cn("rounded-lg px-2 py-1", isOpen && k === i.answer ? "bg-ok-tint font-semibold text-ok-ink" : k === i.selected ? "bg-bad-tint text-bad-ink" : "")}>
                          {LETTERS[k]}. {o}{k === i.selected ? " (your answer)" : ""}{isOpen && k === i.answer ? " ✓" : ""}
                        </li>
                      ))}
                    </ul>
                    {isOpen ? (
                      <div className="mt-2 rounded-xl bg-muted p-3 text-sm">
                        <p><b>Why: </b>{i.why}</p>
                        <p className="mt-1 font-mono text-[11px] text-mute">Source · {i.ref}</p>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setOpen(new Set(open).add(i.id))} className="mt-2 text-sm font-semibold text-left-ink underline">
                        Think first, then show the answer
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
          </ProtectedPaper>
          {data.total > data.items.length && <p className="mt-3 text-xs text-mute">Showing the first {data.items.length} of {data.total}.</p>}
        </>
      )}
    </div>
  );
}
