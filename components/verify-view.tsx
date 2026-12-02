"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, ShieldAlert } from "lucide-react";
import { api } from "@/lib/client";
import type { VerifyResponse } from "@/lib/types";

/** Public page the scorecard's QR code opens. Shows only the candidate's name and result. */
export function VerifyView() {
  const [data, setData] = useState<VerifyResponse | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id") ?? "";
    api<VerifyResponse>(`/api/verify?id=${encodeURIComponent(id)}`)
      .then(setData)
      .catch(() => setData({ valid: false }));
  }, []);
  if (!data) return <p className="container py-16 text-sm text-mute" role="status">Checking…</p>;
  if (!data.valid) {
    return (
      <div className="container max-w-lg py-16 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-bad-ink" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-extrabold">Not verified</h1>
        <p className="mt-2 text-mute">No released Audeo result matches this code. The scorecard may have been altered, or its results are not released yet.</p>
      </div>
    );
  }
  const pct = data.total ? Math.round((Math.max(0, data.marks ?? data.score ?? 0) / data.total) * 1000) / 10 : 0;
  return (
    <div className="container max-w-lg py-16">
      <div className="rounded-3xl border bg-card p-6 text-center shadow-sm">
        <BadgeCheck className="mx-auto h-12 w-12 text-ok-ink" aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-extrabold">Genuine Audeo result</h1>
        <dl className="mt-5 grid gap-3 text-start text-sm">
          <div className="flex justify-between gap-3 border-b pb-2"><dt className="text-mute">Candidate</dt><dd className="font-bold">{data.name}</dd></div>
          <div className="flex justify-between gap-3 border-b pb-2"><dt className="text-mute">Examination</dt><dd className="font-semibold">{data.label}</dd></div>
          <div className="flex justify-between gap-3 border-b pb-2"><dt className="text-mute">Submitted</dt><dd>{data.submittedAt ? new Date(data.submittedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "—"}</dd></div>
          <div className="flex justify-between gap-3 border-b pb-2"><dt className="text-mute">Marks</dt><dd className="font-bold">{data.marks ?? data.score} / {data.total} ({pct}%)</dd></div>
        </dl>
      </div>
    </div>
  );
}
