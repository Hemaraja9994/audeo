"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const input = "h-11 rounded-xl border bg-card px-3 text-sm text-ink";
export const btn = "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold disabled:opacity-50";
export const btnPrimary = cn(btn, "bg-brand text-brand-ink");
export const btnGhost = cn(btn, "border bg-card");
export const btnDanger = cn(btn, "bg-bad-solid text-white");

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-3xl border bg-card p-5 shadow-sm">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-lg font-extrabold">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-mute">{hint}</span>}
    </label>
  );
}

export function Msg({ error, ok }: { error?: string | null; ok?: string | null }) {
  if (error) return <p role="alert" className="mt-3 rounded-xl bg-bad-tint px-3 py-2 text-sm text-bad-ink">{error}</p>;
  if (ok) return <p role="status" className="mt-3 rounded-xl bg-ok-tint px-3 py-2 text-sm text-ok-ink">{ok}</p>;
  return null;
}

export function when(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function downloadCsv(name: string, rows: (string | number | null | undefined)[][]) {
  const text = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
