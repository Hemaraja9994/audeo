"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { ApiError, api } from "@/lib/client";

const REASONS = ["Wrong answer key", "Two options are correct", "Typo or unclear wording", "Explanation is wrong", "Out of syllabus", "Other"];

/** "Report this item" — sends a note to the editorial team (Admin → Reported items). */
export function ReportItemButton({ questionId }: { questionId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]!);
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  if (state === "sent") return <p className="mt-3 text-xs text-ok-ink" role="status">Thank you. The editorial team will review this item.</p>;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-mute hover:text-ink">
        <Flag className="h-3.5 w-3.5" aria-hidden="true" /> Report a problem with this item
      </button>
    );
  }
  return (
    <form
      className="mt-3 grid gap-2 rounded-xl border bg-muted p-3 text-sm"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("sending");
        setError(null);
        try {
          await api("/api/report-item", { method: "POST", body: JSON.stringify({ questionId, reason, note }) });
          setState("sent");
        } catch (err) {
          setError(err instanceof ApiError ? err.message : "Could not send. Try again.");
          setState("idle");
        }
      }}
    >
      <label className="grid gap-1 font-semibold">
        What is wrong?
        <select value={reason} onChange={(e) => setReason(e.target.value)} className="h-10 rounded-lg border bg-card px-2 font-normal">
          {REASONS.map((r) => <option key={r}>{r}</option>)}
        </select>
      </label>
      <label className="grid gap-1 font-semibold">
        Note (optional)
        <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={600} rows={2} className="rounded-lg border bg-card p-2 font-normal" />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={state === "sending"} className="rounded-lg bg-brand px-3 py-2 font-semibold text-brand-ink">Send report</button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg border px-3 py-2">Cancel</button>
      </div>
      {error && <p role="alert" className="text-bad-ink">{error}</p>}
    </form>
  );
}
