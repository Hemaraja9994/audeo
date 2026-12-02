"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { ApiError, api } from "@/lib/client";
import { BADGES, levelOf, useGame } from "@/lib/game";
import { dayKey, shiftDay } from "@/lib/study";
import type { ReportResponse, ReportScope, ReportStat } from "@/lib/types";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"] as const;

const pct = (s: ReportStat) => (s.attempts ? Math.round((s.correct / s.attempts) * 100) : null);

function fmtDay(iso: string | null): string {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

function clock(sec: number | null): string {
  if (sec === null) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function scopeQuery(scope: ReportScope): string {
  if (scope.kind === "test") return `?test=${encodeURIComponent(scope.paperId)}`;
  if (scope.kind === "range") return `?from=${scope.from}&to=${scope.to}`;
  return "";
}

function scopeFromLocation(): ReportScope {
  const p = new URLSearchParams(window.location.search);
  const test = p.get("test");
  if (test) return { kind: "test", paperId: test };
  const from = p.get("from");
  const to = p.get("to");
  if (from && to) return { kind: "range", from, to };
  return { kind: "overall" };
}

/** Accuracy band used for bars and the "Rating" column. */
function band(p: number | null): { label: string; bar: string; text: string } {
  if (p === null) return { label: "Not attempted", bar: "bg-[#E4DFE8]", text: "text-[#5E5566]" };
  if (p >= 75) return { label: "Strong", bar: "bg-[#2E7D46]", text: "text-[#1D6433]" };
  if (p >= 50) return { label: "Developing", bar: "bg-[#E0A800]", text: "text-[#7A5300]" };
  return { label: "Needs work", bar: "bg-[#C0392B]", text: "text-[#9B2A1F]" };
}

function Bar({ value }: { value: number | null }) {
  const b = band(value);
  return (
    <div className="h-2.5 w-full min-w-[60px] overflow-hidden rounded-full bg-[#EFEBF2]" aria-hidden="true">
      <div className={cn("h-full rounded-full", b.bar)} style={{ width: `${value ?? 0}%` }} />
    </div>
  );
}

function SectionTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="mb-3 mt-8 flex items-baseline gap-2 border-b-2 border-[#1E1424] pb-1.5 text-[15px] font-extrabold uppercase tracking-[.08em] text-[#1E1424] [break-after:avoid]">
      <span className="font-mono text-xs text-[#7A5300]">{String(n).padStart(2, "0")}</span>
      {children}
    </h2>
  );
}

export function ReportView() {
  const [scope, setScope] = useState<ReportScope | null>(null);
  const [data, setData] = useState<ReportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const today = useMemo(() => dayKey(new Date()), []);
  const [from, setFrom] = useState(() => shiftDay(dayKey(new Date()), -29));
  const [to, setTo] = useState(today);
  const game = useGame();

  useEffect(() => {
    const s = scopeFromLocation();
    setScope(s);
    if (s.kind === "range") {
      setFrom(s.from);
      setTo(s.to);
    }
  }, []);

  const load = useCallback(async (s: ReportScope) => {
    setLoading(true);
    setError(null);
    try {
      setData(await api<ReportResponse>(`/api/report${scopeQuery(s)}`));
      window.history.replaceState(null, "", `/report${scopeQuery(s)}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The report could not be loaded. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (scope) void load(scope);
  }, [scope, load]);

  const choose = (s: ReportScope) => setScope(s);
  const level = levelOf(game.xp);
  const earned = BADGES.filter((b) => game.badges.includes(b.id));

  const scopeTitle = !data
    ? ""
    : data.scope.kind === "test"
      ? data.tests[0]?.label ?? "Single test"
      : data.scope.kind === "range"
        ? `${fmtDay(data.scope.from)} – ${fmtDay(data.scope.to)}`
        : "All activity to date";
  const accuracy = data ? pct(data.totals) : null;
  let section = 0;

  return (
    <div className="container py-8 pb-24 md:pb-12 print:max-w-none print:p-0">
      {/* ── Controls (not printed) ── */}
      <div className="print:hidden">
        <p className="font-mono text-xs font-bold tracking-[.12em] text-gold-text">PERFORMANCE REPORT</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight">Your report card</h1>
        <p className="mt-2 max-w-2xl text-sm text-mute">
          Choose what to cover, then download it as a PDF to keep or share with your teacher or supervisor.
          In the print window, pick <strong>Save as PDF</strong>.
        </p>

        <div className="mt-6 rounded-[26px] border bg-card p-5">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Report covers">
            {([
              ["overall", "Overall"],
              ["range", "Date range"],
              ["test", "One test"],
            ] as const).map(([kind, label]) => {
              const on = scope?.kind === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => {
                    if (kind === "overall") choose({ kind: "overall" });
                    if (kind === "range") choose({ kind: "range", from, to });
                    if (kind === "test") {
                      const first = data?.allTests[0];
                      if (first) choose({ kind: "test", paperId: first.id });
                      else setScope({ kind: "test", paperId: "" });
                    }
                  }}
                  className={cn("arcade-press-sm rounded-xl px-4 py-2.5 text-sm font-extrabold", on ? "bg-gold text-gold-ink [--sh:#B88A00]" : "bg-muted text-ink")}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {scope?.kind === "range" && (
            <form
              className="mt-4 flex flex-wrap items-end gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                choose({ kind: "range", from, to });
              }}
            >
              <label className="grid gap-1 text-sm font-semibold">
                From
                <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="h-11 rounded-xl border bg-muted px-3 text-ink" />
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                To
                <input type="date" value={to} min={from} max={today} onChange={(e) => setTo(e.target.value)} className="h-11 rounded-xl border bg-muted px-3 text-ink" />
              </label>
              <div className="flex flex-wrap gap-2">
                {[7, 30, 90].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      const f = shiftDay(today, -(n - 1));
                      setFrom(f);
                      setTo(today);
                      choose({ kind: "range", from: f, to: today });
                    }}
                    className="h-11 rounded-xl border px-3 text-sm font-semibold"
                  >
                    Last {n} days
                  </button>
                ))}
              </div>
              <button type="submit" className="arcade-press-sm h-11 rounded-xl bg-gold px-4 text-sm font-extrabold text-gold-ink [--sh:#B88A00]">Show</button>
            </form>
          )}

          {scope?.kind === "test" && (
            <div className="mt-4">
              {data && data.allTests.length === 0 ? (
                <p className="text-sm text-mute">
                  No submitted tests yet. Sit a <Link href="/mock" className="font-semibold text-left-ink underline">mock exam</Link> or the{" "}
                  <Link href="/weekly" className="font-semibold text-left-ink underline">weekly test</Link> first.
                </p>
              ) : (
                <label className="grid max-w-md gap-1 text-sm font-semibold">
                  Test
                  <select
                    value={scope.paperId}
                    onChange={(e) => choose({ kind: "test", paperId: e.target.value })}
                    className="h-11 rounded-xl border bg-muted px-3 text-ink"
                  >
                    {data?.allTests.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label} · {fmtDateTime(t.submittedAt)} · {t.score}/{t.total}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!data || loading}
              onClick={() => window.print()}
              className="arcade-press inline-flex items-center gap-2 rounded-2xl bg-gold px-5 py-3.5 font-extrabold text-gold-ink [--sh:#B88A00] disabled:opacity-60"
            >
              <Printer className="h-5 w-5" aria-hidden="true" /> Download PDF
            </button>
            {loading && <span className="text-sm text-mute" role="status">Building your report…</span>}
          </div>
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl bg-bad-tint px-4 py-3 text-sm text-bad-ink">{error}</p>}
      </div>

      {/* ── The printable report: a white A4-style sheet in every theme ── */}
      {data && (
        <article
          aria-label="Performance report"
          className="report-sheet mx-auto mt-8 max-w-[860px] rounded-2xl bg-white p-[clamp(18px,4vw,44px)] text-[#1E1424] shadow-[0_20px_50px_rgba(0,0,0,.35)] print:mt-0 print:max-w-none print:rounded-none print:p-0 print:shadow-none"
        >
          {/* Letterhead */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-4 border-[#FFC629] pb-4">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 grid-cols-2 grid-rows-2 place-items-center rounded-xl border-2 border-[#1E1424] bg-white" aria-hidden="true">
                <span className="h-3 w-3 rounded-full border-[2.6px] border-[#C62828]" />
                <span />
                <span />
                <span className="font-mono text-base font-bold leading-none text-[#1E5AA8]">×</span>
              </div>
              <div>
                <p className="text-xl font-extrabold leading-tight tracking-tight">Audeo</p>
                <p className="text-xs text-[#5E5566]">Praxis Series · BASLP Audiology</p>
              </div>
            </div>
            <div className="text-end">
              <p className="font-mono text-[11px] font-bold tracking-[.12em] text-[#7A5300]">PERFORMANCE REPORT</p>
              <p className="text-lg font-extrabold">{scopeTitle}</p>
              <p className="text-xs text-[#5E5566]">Generated {fmtDateTime(data.generatedAt)} IST</p>
            </div>
          </div>

          {/* Student details */}
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">Student</dt><dd className="font-bold">{data.student.name}</dd></div>
            <div className="col-span-1 min-w-0"><dt className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">Email</dt><dd className="truncate">{data.student.email}</dd></div>
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">Activity in report</dt><dd>{data.firstDay ? `${fmtDay(data.firstDay)} – ${fmtDay(data.lastDay)}` : "No activity"}</dd></div>
            <div><dt className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">Member since</dt><dd>{fmtDay(data.student.joined)}</dd></div>
          </dl>

          {/* Summary */}
          <SectionTitle n={++section}>Summary</SectionTitle>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 [break-inside:avoid]">
            {[
              { k: "Accuracy", v: accuracy === null ? "—" : `${accuracy}%`, s: band(accuracy).label },
              { k: "Answers", v: data.totals.attempts.toLocaleString("en-IN"), s: `${data.totals.correct.toLocaleString("en-IN")} correct` },
              { k: "Distinct items", v: data.totals.items.toLocaleString("en-IN"), s: `${data.stillWrongTotal} still wrong` },
              { k: "Active days", v: String(data.totals.activeDays), s: `current streak ${data.totals.streak} d` },
              { k: "Level", v: String(level.level), s: `${game.xp.toLocaleString("en-IN")} XP` },
              { k: "Best combo", v: `×${Math.min(5, Math.max(1, game.bestCombo))}`, s: "right answers in a row" },
              { k: "Tests in report", v: String(data.tests.length), s: "mock + weekly" },
              { k: "Badges", v: `${earned.length}/${BADGES.length}`, s: "achievements" },
            ].map((t) => (
              <div key={t.k} className="rounded-xl border border-[#E4DFE8] bg-[#FBFAFC] px-3.5 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5E5566]">{t.k}</p>
                <p className="mt-0.5 text-2xl font-extrabold tracking-tight">{t.v}</p>
                <p className="text-xs text-[#5E5566]">{t.s}</p>
              </div>
            ))}
          </div>

          {/* By subject */}
          <SectionTitle n={++section}>Accuracy by subject</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="text-start text-[11px] uppercase tracking-wider text-[#5E5566]">
                  <th className="py-1.5 pr-2 font-bold">Code</th>
                  <th className="py-1.5 pr-2 font-bold">Subject</th>
                  <th className="py-1.5 pr-2 font-bold">Sem</th>
                  <th className="py-1.5 pr-2 text-end font-bold">Answers</th>
                  <th className="py-1.5 pr-2 text-end font-bold">Correct</th>
                  <th className="w-[28%] py-1.5 pr-2 font-bold">Accuracy</th>
                  <th className="py-1.5 font-bold">Rating</th>
                </tr>
              </thead>
              <tbody>
                {data.bySubject.map((s) => {
                  const p = pct(s);
                  const b = band(p);
                  return (
                    <tr key={s.code} className="border-t border-[#EFEBF2] [break-inside:avoid]">
                      <td className="py-1.5 pr-2 font-mono text-xs">{s.code}</td>
                      <td className="py-1.5 pr-2">{s.title}</td>
                      <td className="py-1.5 pr-2">{s.semester}</td>
                      <td className="py-1.5 pr-2 text-end tabular-nums">{s.attempts}</td>
                      <td className="py-1.5 pr-2 text-end tabular-nums">{s.correct}</td>
                      <td className="py-1.5 pr-2"><div className="flex items-center gap-2"><Bar value={p} /><span className="w-10 text-end tabular-nums">{p === null ? "—" : `${p}%`}</span></div></td>
                      <td className={cn("py-1.5 text-xs font-bold", b.text)}>{b.label}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Bloom + difficulty */}
          <SectionTitle n={++section}>Accuracy by Bloom level and difficulty</SectionTitle>
          <div className="grid gap-6 sm:grid-cols-2 [break-inside:avoid]">
            {[
              { title: "Bloom's taxonomy level", rows: data.byBloom.map((b) => ({ k: b.bloom, ...b })) },
              { title: "Difficulty", rows: data.byDifficulty.map((d) => ({ k: d.difficulty, ...d })) },
            ].map((group) => (
              <table key={group.title} className="w-full border-collapse text-sm">
                <caption className="pb-1.5 text-start text-xs font-bold text-[#5E5566]">{group.title}</caption>
                <tbody>
                  {group.rows.map((r) => {
                    const p = pct(r);
                    return (
                      <tr key={r.k} className="border-t border-[#EFEBF2]">
                        <td className="w-28 py-1.5 pr-2 font-semibold">{r.k}</td>
                        <td className="py-1.5 pr-2"><Bar value={p} /></td>
                        <td className="w-24 py-1.5 text-end tabular-nums text-xs">{p === null ? "—" : `${p}%`} · {r.correct}/{r.attempts}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ))}
          </div>

          {/* Tests */}
          <SectionTitle n={++section}>Mock and weekly test history</SectionTitle>
          {data.tests.length === 0 ? (
            <p className="text-sm text-[#5E5566]">No mock or weekly tests were submitted in this period.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="text-start text-[11px] uppercase tracking-wider text-[#5E5566]">
                    <th className="py-1.5 pr-2 font-bold">Test</th>
                    <th className="py-1.5 pr-2 font-bold">Submitted</th>
                    <th className="py-1.5 pr-2 text-end font-bold">Score</th>
                    <th className="py-1.5 pr-2 text-end font-bold">%</th>
                    <th className="py-1.5 text-end font-bold">Time used / allowed</th>
                  </tr>
                </thead>
                <tbody>
                  {data.tests.map((t) => {
                    const p = t.total ? Math.round((t.score / t.total) * 100) : null;
                    return (
                      <tr key={t.id} className="border-t border-[#EFEBF2] [break-inside:avoid]">
                        <td className="py-1.5 pr-2 font-semibold">{t.label}</td>
                        <td className="py-1.5 pr-2">{fmtDateTime(t.submittedAt)}</td>
                        <td className="py-1.5 pr-2 text-end tabular-nums">{t.score} / {t.total}</td>
                        <td className={cn("py-1.5 pr-2 text-end font-bold tabular-nums", band(p).text)}>{p === null ? "—" : `${p}%`}</td>
                        <td className="py-1.5 text-end tabular-nums">{clock(t.timeUsedSec)} / {clock(t.timeLimitSec)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Weak chapters */}
          <SectionTitle n={++section}>Chapters to revise</SectionTitle>
          {data.weakChapters.length === 0 ? (
            <p className="text-sm text-[#5E5566]">
              {data.totals.attempts ? "No weak chapters found in this period. Keep it up." : "No answers in this period yet."}
            </p>
          ) : (
            <ol className="grid gap-2 sm:grid-cols-2">
              {data.weakChapters.map((c, i) => {
                const p = pct(c);
                return (
                  <li key={`${c.code}-${c.chapter}`} className="flex items-start gap-3 rounded-xl border border-[#E4DFE8] px-3.5 py-2.5 [break-inside:avoid]">
                    <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-[#1E1424] font-mono text-xs font-bold text-[#FFC629]">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold leading-snug">Ch {c.chapter} · {c.title}</p>
                      <p className="text-xs text-[#5E5566]">{c.code} · {c.subject}</p>
                      <div className="mt-1.5 flex items-center gap-2"><Bar value={p} /><span className="w-24 text-end text-xs tabular-nums">{p}% · {c.correct}/{c.attempts}</span></div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Still wrong */}
          <SectionTitle n={++section}>Items still answered wrong</SectionTitle>
          {data.stillWrong.length === 0 ? (
            <p className="text-sm text-[#5E5566]">None. Every item answered in this period was right on the latest try.</p>
          ) : (
            <>
              <p className="mb-3 text-xs text-[#5E5566]">
                The latest answer to each of these items was wrong.{" "}
                {data.stillWrongTotal > data.stillWrong.length
                  ? `Showing ${data.stillWrong.length} of ${data.stillWrongTotal}, from the weakest chapters first.`
                  : `${data.stillWrongTotal} in total.`}
              </p>
              <ol className="space-y-3">
                {data.stillWrong.map((q, i) => (
                  <li key={q.id} className="rounded-xl border border-[#E4DFE8] p-3.5 text-sm [break-inside:avoid]">
                    <p className="font-mono text-[11px] text-[#5E5566]">{i + 1}. {q.id} · {q.code} Ch {q.chapter} · {q.chapterTitle}</p>
                    <p className="mt-1 font-bold leading-snug">{q.stem}</p>
                    <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                      {q.options.map((o, k) => (
                        <li
                          key={k}
                          className={cn(
                            "rounded-lg px-2 py-1",
                            k === q.answer ? "bg-[#E4F1E6] font-semibold text-[#1D6433]" : k === q.selected ? "bg-[#FBE8E5] text-[#9B2A1F] line-through" : "text-[#3A3042]"
                          )}
                        >
                          {LETTERS[k]}. {o}
                          {k === q.answer && " ✓"}
                          {k === q.selected && k !== q.answer && " (your answer)"}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 leading-relaxed"><span className="font-bold">Why: </span>{q.why}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#5E5566]">Source · {q.ref}</p>
                  </li>
                ))}
              </ol>
            </>
          )}

          {/* Badges */}
          <SectionTitle n={++section}>Badges earned</SectionTitle>
          <ul className="flex flex-wrap gap-2 [break-inside:avoid]">
            {BADGES.map((b) => {
              const on = game.badges.includes(b.id);
              return (
                <li key={b.id} className={cn("rounded-full border px-3 py-1 text-xs font-bold", on ? "border-[#E0A800] bg-[#FFF4D1] text-[#1E1424]" : "border-[#E4DFE8] text-[#A39AAB]")}>
                  {on ? "★" : "☆"} {b.title}
                </li>
              );
            })}
          </ul>

          <footer className="mt-8 border-t border-[#E4DFE8] pt-3 text-[11px] leading-relaxed text-[#5E5566]">
            Scores, tests and items come from the student&apos;s Audeo account. Level, XP, combo and badges are game
            rewards kept on the device that printed this report. Accuracy bands: Strong ≥ 75%, Developing 50–74%, Needs work &lt; 50%.
            Items are mapped to the RCI B.ASLP curriculum. audeo.praxis-series.workers.dev
          </footer>
        </article>
      )}
    </div>
  );
}
