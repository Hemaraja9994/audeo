"use client";

import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/client";
import { SUBJECTS } from "@/lib/subjects";
import { cn } from "@/lib/utils";
import { Card, Field, Msg, btnDanger, btnGhost, btnPrimary, downloadCsv, input, when } from "./ui";

type AdminTest = {
  id: string;
  title: string;
  opensAt: string;
  closesAt: string;
  minutes: number;
  negative: number;
  accessCode: string | null;
  size: number;
  released: boolean;
  state: "upcoming" | "open" | "closed";
  started: number;
  submitted: number;
};

type Results = {
  test: { id: string; title: string; size: number; negative: number; released: boolean };
  ranked: { rank: number; name: string; email: string; score: number; total: number; marks: number; timeUsedSec: number | null; submittedAt: string | null }[];
  items: { n: number; id: string; code: string; stem: string; answer: number; spread: number[]; blank: number; difficulty: number | null; discrimination: number | null }[];
};

function localInput(d: Date): string {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

const clock = (s: number | null) => (s === null ? "—" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);

export function TestsTab() {
  const [items, setItems] = useState<AdminTest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [results, setResults] = useState<Results | null>(null);
  const now = new Date();
  const [form, setForm] = useState({
    title: "",
    opensAt: localInput(new Date(now.getTime() + 3600000)),
    closesAt: localInput(new Date(now.getTime() + 3600000 * 3)),
    minutes: 30,
    count: 25,
    negative: 0,
    accessCode: "",
    subjects: [] as string[],
  });

  const load = () => api<{ items: AdminTest[] }>("/api/admin/tests").then((d) => setItems(d.items)).catch((e: unknown) => setError(e instanceof ApiError ? e.message : "Could not load tests."));
  useEffect(() => {
    void load();
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(null);
    try {
      await api("/api/admin/tests", {
        method: "POST",
        body: JSON.stringify({ ...form, opensAt: new Date(form.opensAt).toISOString(), closesAt: new Date(form.closesAt).toISOString() }),
      });
      setOk(`“${form.title}” is scheduled.`);
      setForm({ ...form, title: "" });
      void load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The test could not be created.");
    }
  }

  async function act(id: string, action: "release" | "hide" | "close" | "delete") {
    if (action === "delete" && !window.confirm("Delete this test?")) return;
    setError(null);
    try {
      await api("/api/admin/tests/update", { method: "POST", body: JSON.stringify({ id, action }) });
      void load();
      if (results?.test.id === id) void openResults(id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "That did not work.");
    }
  }

  async function openResults(id: string) {
    try {
      setResults(await api<Results>(`/api/admin/tests/results?id=${id}`));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Results could not be loaded.");
    }
  }

  return (
    <div className="grid gap-5">
      <Card title="Schedule a test">
        <form onSubmit={create} className="grid gap-4 md:grid-cols-2">
          <Field label="Title"><input className={input} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Weekly test 12 – Diagnostic audiology" required /></Field>
          <Field label="Access code (optional)" hint="Students must type this to start. Leave empty for no code."><input className={input} value={form.accessCode} onChange={(e) => setForm({ ...form, accessCode: e.target.value })} /></Field>
          <Field label="Opens"><input type="datetime-local" className={input} value={form.opensAt} onChange={(e) => setForm({ ...form, opensAt: e.target.value })} required /></Field>
          <Field label="Closes"><input type="datetime-local" className={input} value={form.closesAt} onChange={(e) => setForm({ ...form, closesAt: e.target.value })} required /></Field>
          <div className="grid grid-cols-3 gap-3 md:col-span-2">
            <Field label="Items"><input type="number" min={5} max={200} className={input} value={form.count} onChange={(e) => setForm({ ...form, count: Number(e.target.value) })} /></Field>
            <Field label="Minutes"><input type="number" min={5} max={300} className={input} value={form.minutes} onChange={(e) => setForm({ ...form, minutes: Number(e.target.value) })} /></Field>
            <Field label="Negative marks">
              <select className={input} value={form.negative} onChange={(e) => setForm({ ...form, negative: Number(e.target.value) })}>
                {[0, 0.25, 0.33, 0.5, 1].map((n) => <option key={n} value={n}>{n === 0 ? "None" : `−${n} per wrong`}</option>)}
              </select>
            </Field>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm font-semibold">Subjects <span className="font-normal text-mute">(none selected = all subjects, in proportion)</span></p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUBJECTS.map((s) => {
                const on = form.subjects.includes(s.code);
                return (
                  <button key={s.code} type="button" title={s.title} aria-pressed={on} onClick={() => setForm({ ...form, subjects: on ? form.subjects.filter((c) => c !== s.code) : [...form.subjects, s.code] })} className={cn("rounded-full border px-3 py-1.5 text-sm", on ? "border-brand bg-brand text-brand-ink" : "bg-card")}>
                    {s.code}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="md:col-span-2"><button type="submit" className={btnPrimary}>Schedule test</button></div>
        </form>
        <Msg error={error} ok={ok} />
      </Card>

      <Card title="All tests">
        {!items ? <p className="text-sm text-mute">Loading…</p> : items.length === 0 ? <p className="text-sm text-mute">No tests yet.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-mute">
                <tr><th className="py-2 text-start">Test</th><th className="text-start">Window</th><th className="text-end">Items</th><th className="text-end">Started / submitted</th><th className="text-start ps-3">Status</th><th className="text-end">Actions</th></tr>
              </thead>
              <tbody>
                {items.map((t) => (
                  <tr key={t.id} className="border-t align-top">
                    <td className="py-2.5 pe-2 font-semibold">{t.title}{t.accessCode && <span className="block font-mono text-xs font-normal text-mute">code: {t.accessCode}</span>}</td>
                    <td className="py-2.5 pe-2 text-xs text-mute">{when(t.opensAt)}<br />→ {when(t.closesAt)}</td>
                    <td className="py-2.5 text-end tabular-nums">{t.size} · {t.minutes}m{t.negative ? ` · −${t.negative}` : ""}</td>
                    <td className="py-2.5 text-end tabular-nums">{t.started} / {t.submitted}</td>
                    <td className="py-2.5 ps-3">
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", t.state === "open" ? "bg-ok-tint text-ok-ink" : t.state === "upcoming" ? "bg-brand-tint" : "bg-muted text-mute")}>{t.state}</span>
                      {t.released && <span className="ms-1 rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-gold-ink">released</span>}
                    </td>
                    <td className="py-2.5">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button type="button" className={btnGhost} onClick={() => void openResults(t.id)}>Results</button>
                        {t.released ? <button type="button" className={btnGhost} onClick={() => void act(t.id, "hide")}>Hide results</button> : <button type="button" className={btnPrimary} onClick={() => void act(t.id, "release")}>Release results</button>}
                        {t.state !== "closed" && <button type="button" className={btnGhost} onClick={() => void act(t.id, "close")}>Close now</button>}
                        {t.started === 0 && <button type="button" className={btnDanger} onClick={() => void act(t.id, "delete")}>Delete</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {results && (
        <Card
          title={`Results · ${results.test.title}`}
          actions={
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnGhost} onClick={() => downloadCsv(`${results.test.title}-ranked.csv`, [["Rank", "Name", "Email", "Right", "Items", "Marks", "Time (s)", "Submitted"], ...results.ranked.map((r) => [r.rank, r.name, r.email, r.score, r.total, r.marks, r.timeUsedSec, r.submittedAt])])}>Ranked list (CSV)</button>
              <button type="button" className={btnGhost} onClick={() => downloadCsv(`${results.test.title}-item-analysis.csv`, [["No.", "Item", "Subject", "Key", "A", "B", "C", "D", "Blank", "Difficulty index %", "Discrimination"], ...results.items.map((i) => [i.n, i.id, i.code, "ABCD"[i.answer] ?? "", ...i.spread, i.blank, i.difficulty, i.discrimination])])}>Item analysis (CSV)</button>
              <button type="button" className={btnGhost} onClick={() => setResults(null)}>Close</button>
            </div>
          }
        >
          <p className="text-sm text-mute">{results.ranked.length} submitted · results {results.test.released ? "released to students" : "not yet released"}.</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-mute"><tr><th className="py-2 text-start">Rank</th><th className="text-start">Student</th><th className="text-end">Right</th><th className="text-end">Marks</th><th className="text-end">Time</th></tr></thead>
              <tbody>
                {results.ranked.map((r) => (
                  <tr key={r.email} className="border-t"><td className="py-2 font-bold">{r.rank}</td><td>{r.name}<span className="block text-xs text-mute">{r.email}</span></td><td className="text-end tabular-nums">{r.score}/{r.total}</td><td className="text-end font-bold tabular-nums">{r.marks}</td><td className="text-end tabular-nums">{clock(r.timeUsedSec)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="mt-6 font-extrabold">Item analysis</h3>
          <p className="text-xs text-mute">Difficulty index = % who answered correctly (30–70% is ideal). Discrimination = upper 27% minus lower 27% (≥ 0.3 good; below 0.2 or negative, review the item).</p>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-mute"><tr><th className="py-2 text-start">#</th><th className="text-start">Item</th><th className="text-end">A</th><th className="text-end">B</th><th className="text-end">C</th><th className="text-end">D</th><th className="text-end">Blank</th><th className="text-end">P %</th><th className="text-end">D</th></tr></thead>
              <tbody>
                {results.items.map((i) => (
                  <tr key={i.id} className="border-t align-top">
                    <td className="py-2">{i.n}</td>
                    <td className="max-w-[340px] pe-2"><span className="font-mono text-xs text-mute">{i.id}</span><span className="block truncate">{i.stem}</span></td>
                    {i.spread.map((c, k) => <td key={k} className={cn("text-end tabular-nums", k === i.answer && "font-bold text-ok-ink")}>{c}</td>)}
                    <td className="text-end tabular-nums">{i.blank}</td>
                    <td className={cn("text-end tabular-nums", i.difficulty !== null && (i.difficulty < 30 || i.difficulty > 85) && "text-bad-ink")}>{i.difficulty ?? "—"}</td>
                    <td className={cn("text-end tabular-nums", i.discrimination !== null && i.discrimination < 0.2 && "font-bold text-bad-ink")}>{i.discrimination ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
