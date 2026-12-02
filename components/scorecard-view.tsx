"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Printer } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { ApiError, api } from "@/lib/client";
import type { PaperView } from "@/lib/types";
import { cn } from "@/lib/utils";

function clock(sec: number | null | undefined): string {
  if (sec === null || sec === undefined) return "—";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

function grade(p: number): string {
  if (p >= 75) return "Distinction";
  if (p >= 60) return "First class";
  if (p >= 50) return "Second class";
  if (p >= 40) return "Pass";
  return "Below pass";
}

/** Formal, printable scorecard for one submitted mock, weekly or scheduled test, with a QR code to verify it. */
export function ScorecardView() {
  const { user } = useAuth();
  const [paper, setPaper] = useState<PaperView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [verifyUrl, setVerifyUrl] = useState("");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id") ?? "";
    if (!/^[0-9a-f-]{36}$/.test(id)) {
      setError("This scorecard link is not complete.");
      return;
    }
    const url = `${window.location.origin}/verify?id=${id}`;
    setVerifyUrl(url);
    QRCode.toDataURL(url, { margin: 1, width: 220, color: { dark: "#1E1424", light: "#FFFFFF" } }).then(setQr).catch(() => setQr(null));
    api<{ paper: PaperView }>(`/api/papers/${id}`)
      .then((d) => setPaper(d.paper))
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "The scorecard could not be loaded."));
  }, []);

  const rows = useMemo(() => {
    if (!paper) return [];
    const by = new Map<string, { code: string; subject: string; total: number; right: number; wrong: number; blank: number }>();
    paper.questions.forEach((q) => {
      const r = paper.review.find((x) => x.questionId === q.id);
      const row = by.get(q.code) ?? { code: q.code, subject: q.subject, total: 0, right: 0, wrong: 0, blank: 0 };
      row.total += 1;
      if (r?.selected === null || r?.selected === undefined) row.blank += 1;
      else if (r.correct) row.right += 1;
      else row.wrong += 1;
      by.set(q.code, row);
    });
    return [...by.values()].sort((a, b) => a.code.localeCompare(b.code));
  }, [paper]);

  if (error) return <p role="alert" className="container py-10 text-sm text-bad-ink">{error}</p>;
  if (!paper) return <p className="container py-10 text-sm text-mute" role="status">Loading scorecard…</p>;
  if (!paper.submitted) return <p className="container py-10">This paper has not been submitted yet. <Link href="/history" className="underline">Back to history</Link></p>;
  if (paper.released === false) return <p className="container py-10">Results for this test have not been released yet. <Link href="/history" className="underline">Back to history</Link></p>;

  const score = paper.score ?? 0;
  const right = rows.reduce((a, r) => a + r.right, 0);
  const wrong = rows.reduce((a, r) => a + r.wrong, 0);
  const blank = rows.reduce((a, r) => a + r.blank, 0);
  const marks = paper.marks ?? score;
  const pct = paper.total ? Math.round((Math.max(0, marks) / paper.total) * 1000) / 10 : 0;
  const attemptedPct = paper.total ? Math.round(((right + wrong) / paper.total) * 100) : 0;
  const accuracy = right + wrong ? Math.round((right / (right + wrong)) * 100) : 0;
  const ref = paper.id.slice(0, 8).toUpperCase();

  return (
    <div className="container py-8 pb-24 print:max-w-none print:p-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/history" className="text-sm font-semibold text-left-ink underline">← History</Link>
        <button type="button" onClick={() => window.print()} className="arcade-press inline-flex items-center gap-2 rounded-2xl bg-gold px-5 py-3 font-extrabold text-gold-ink [--sh:#B88A00]">
          <Printer className="h-5 w-5" aria-hidden="true" /> Download PDF
        </button>
      </div>

      <article className="report-sheet mx-auto max-w-[820px] rounded-2xl bg-white p-[clamp(18px,4vw,44px)] text-[#1E1424] shadow-[0_20px_50px_rgba(0,0,0,.25)] print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-4 border-[#FFC629] pb-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 grid-cols-2 grid-rows-2 place-items-center rounded-xl border-2 border-[#1E1424]" aria-hidden="true">
              <span className="h-3 w-3 rounded-full border-[2.6px] border-[#C62828]" /><span /><span />
              <span className="font-mono text-base font-bold leading-none text-[#1E5AA8]">×</span>
            </div>
            <div>
              <p className="text-xl font-extrabold leading-tight">Audeo · Praxis in Audiology</p>
              <p className="text-xs text-[#5E5566]">Online examination portal · BASLP entrance and job-entry examinations</p>
            </div>
          </div>
          <div className="text-end">
            <p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#7A5300]">SCORECARD</p>
            <p className="font-mono text-sm font-bold">Ref. {ref}</p>
          </div>
        </header>

        <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_auto]">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">Candidate</dt><dd className="text-base font-extrabold">{user?.name}</dd></div>
            <div className="min-w-0"><dt className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">Email</dt><dd className="truncate">{user?.email}</dd></div>
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">Examination</dt><dd className="font-semibold">{paper.label}</dd></div>
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">Items · Time allowed</dt><dd>{paper.total} · {clock(paper.timeLimitSec)}</dd></div>
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">Time taken</dt><dd>{clock(paper.timeUsedSec)}</dd></div>
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">Marking</dt><dd>+1 right{paper.negative ? ` · −${paper.negative} wrong` : " · no negative marks"}</dd></div>
          </dl>
          <div className="text-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- data: URL QR code */}
            {qr && <img src={qr} alt="QR code to verify this scorecard" className="mx-auto h-28 w-28" />}
            <p className="mt-1 text-[10px] text-[#5E5566]">Scan to verify</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 [break-inside:avoid]">
          {[
            ["Marks", `${marks} / ${paper.total}`],
            ["Percentage", `${pct}%`],
            ["Result", grade(pct)],
            ["Accuracy", `${accuracy}%`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border-2 border-[#1E1424] px-3 py-3 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">{k}</p>
              <p className="mt-0.5 text-2xl font-extrabold">{v}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-[#5E5566]">Right {right} · Wrong {wrong} · Not answered {blank} · Attempted {attemptedPct}%</p>

        <h2 className="mt-7 border-b-2 border-[#1E1424] pb-1 text-sm font-extrabold uppercase tracking-[.08em]">Subject-wise analysis</h2>
        <table className="mt-2 w-full border-collapse text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-[#5E5566]">
              <th className="py-1.5 pr-2 text-start font-bold">Code</th>
              <th className="py-1.5 pr-2 text-start font-bold">Subject</th>
              <th className="py-1.5 pr-2 text-end font-bold">Items</th>
              <th className="py-1.5 pr-2 text-end font-bold">Right</th>
              <th className="py-1.5 pr-2 text-end font-bold">Wrong</th>
              <th className="py-1.5 pr-2 text-end font-bold">Blank</th>
              <th className="py-1.5 text-end font-bold">Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const p = Math.round((r.right / r.total) * 100);
              return (
                <tr key={r.code} className="border-t border-[#EFEBF2] [break-inside:avoid]">
                  <td className="py-1.5 pr-2 font-mono text-xs">{r.code}</td>
                  <td className="py-1.5 pr-2">{r.subject}</td>
                  <td className="py-1.5 pr-2 text-end tabular-nums">{r.total}</td>
                  <td className="py-1.5 pr-2 text-end tabular-nums text-[#1D6433]">{r.right}</td>
                  <td className="py-1.5 pr-2 text-end tabular-nums text-[#9B2A1F]">{r.wrong}</td>
                  <td className="py-1.5 pr-2 text-end tabular-nums">{r.blank}</td>
                  <td className={cn("py-1.5 text-end font-bold tabular-nums", p >= 75 ? "text-[#1D6433]" : p >= 50 ? "text-[#7A5300]" : "text-[#9B2A1F]")}>{p}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <footer className="mt-8 grid gap-4 border-t border-[#E4DFE8] pt-3 text-[11px] leading-relaxed text-[#5E5566] sm:grid-cols-[1fr_auto]">
          <p>
            Generated from the candidate&apos;s Audeo account. Verify at{" "}
            <span className="break-all font-mono">{verifyUrl}</span>. Grade bands: Distinction ≥ 75%, First class ≥ 60%, Second class ≥ 50%, Pass ≥ 40%.
            This is a practice examination record and not a university or RCI certificate.
          </p>
          <div className="self-end text-center">
            <div className="h-10 w-40 border-b border-[#1E1424]" />
            <p className="mt-1">Faculty / coordinator signature</p>
          </div>
        </footer>
      </article>
    </div>
  );
}
