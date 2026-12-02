"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { Question } from "@/lib/types";
import { Card, btnGhost, btnPrimary, when } from "./ui";

type Report = { id: string; reason: string; note: string | null; at: string; student: string; question: (Question & { hidden: boolean }) | null };

export function ReportsTab() {
  const [status, setStatus] = useState<"open" | "resolved">("open");
  const [items, setItems] = useState<Report[] | null>(null);
  const load = () => api<{ items: Report[] }>(`/api/admin/reports?status=${status}`).then((d) => setItems(d.items)).catch(() => setItems([]));
  useEffect(() => {
    void load();
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  async function resolve(id: string, reopen = false) {
    await api("/api/admin/reports/resolve", { method: "POST", body: JSON.stringify({ id, reopen }) }).catch(() => undefined);
    void load();
  }
  async function hide(id: string, hidden: boolean) {
    await api("/api/admin/questions/hide", { method: "POST", body: JSON.stringify({ id, hidden }) }).catch(() => undefined);
    void load();
  }

  return (
    <Card
      title="Items reported by students"
      actions={
        <div className="flex gap-2">
          <button type="button" className={status === "open" ? btnPrimary : btnGhost} onClick={() => setStatus("open")}>Open</button>
          <button type="button" className={status === "resolved" ? btnPrimary : btnGhost} onClick={() => setStatus("resolved")}>Resolved</button>
        </div>
      }
    >
      {!items ? <p className="text-sm text-mute">Loading…</p> : items.length === 0 ? <p className="text-sm text-mute">Nothing here.</p> : (
        <ul className="divide-y">
          {items.map((r) => (
            <li key={r.id} className="py-4">
              <p className="text-xs text-mute">{when(r.at)} · {r.student}</p>
              <p className="mt-1 font-semibold text-bad-ink">{r.reason}{r.note ? ` — “${r.note}”` : ""}</p>
              {r.question && (
                <div className="mt-2 rounded-xl bg-muted p-3 text-sm">
                  <p className="font-mono text-xs text-mute">{r.question.id}{r.question.hidden ? " · HIDDEN" : ""}</p>
                  <p className="font-semibold">{r.question.stem}</p>
                  <ol className="mt-1 grid gap-0.5 sm:grid-cols-2">
                    {r.question.options.map((o, k) => <li key={k} className={k === r.question!.answer ? "font-semibold text-ok-ink" : ""}>{"ABCD"[k]}. {o}{k === r.question!.answer ? " ✓ key" : ""}</li>)}
                  </ol>
                  <p className="mt-1 text-mute">{r.question.why}</p>
                </div>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                {r.question && <a className={btnGhost} href={`/admin?tab=questions`} onClick={() => navigator.clipboard?.writeText(r.question!.id).catch(() => undefined)}>Edit item (ID copied)</a>}
                {r.question && <button type="button" className={btnGhost} onClick={() => void hide(r.question!.id, !r.question!.hidden)}>{r.question.hidden ? "Unhide item" : "Hide item"}</button>}
                {status === "open" ? <button type="button" className={btnPrimary} onClick={() => void resolve(r.id)}>Mark resolved</button> : <button type="button" className={btnGhost} onClick={() => void resolve(r.id, true)}>Reopen</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
