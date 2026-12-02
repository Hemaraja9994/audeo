"use client";

import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/client";
import { SUBJECTS } from "@/lib/subjects";
import { BLOOMS, DIFFICULTIES, type Question } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Card, Field, Msg, btnGhost, btnPrimary, input } from "./ui";

type AdminQuestion = Question & { hidden: boolean };

/** Excel columns, the same for download and upload (sheet "Items"). */
const COLUMNS = ["ID", "Code", "Chapter", "Question", "Option A", "Option B", "Option C", "Option D", "Answer", "Explanation", "Reference", "Difficulty", "Bloom", "Type"] as const;

const ALIASES: Record<string, (typeof COLUMNS)[number]> = {
  id: "ID", itemid: "ID", code: "Code", subjectcode: "Code", course: "Code", chapter: "Chapter", unit: "Chapter",
  question: "Question", stem: "Question", optiona: "Option A", optionb: "Option B", optionc: "Option C", optiond: "Option D",
  answer: "Answer", key: "Answer", explanation: "Explanation", why: "Explanation", reference: "Reference", ref: "Reference", source: "Reference",
  difficulty: "Difficulty", bloom: "Bloom", bloomlevel: "Bloom", type: "Type", itemtype: "Type",
};

function toRow(q: Question) {
  return [q.id, q.code, q.chapter, q.stem, ...q.options, "ABCD"[q.answer], q.why, q.ref, q.difficulty, q.bloom, q.caseBased ? "Case-based" : "Knowledge"];
}

function fromRow(r: Record<string, unknown>) {
  const v = (k: (typeof COLUMNS)[number]) => String(r[k] ?? "").trim();
  return {
    id: v("ID"),
    code: v("Code"),
    chapter: Number(v("Chapter")),
    stem: v("Question"),
    options: [v("Option A"), v("Option B"), v("Option C"), v("Option D")],
    answer: "ABCD".indexOf(v("Answer").toUpperCase().slice(0, 1)),
    why: v("Explanation"),
    ref: v("Reference"),
    difficulty: v("Difficulty"),
    bloom: v("Bloom") === "Analyze" ? "Analyse" : v("Bloom"),
    caseBased: /case/i.test(v("Type")),
  };
}

export function QuestionsTab() {
  const [q, setQ] = useState("");
  const [code, setCode] = useState("");
  const [hiddenOnly, setHiddenOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<{ total: number; items: AdminQuestion[] } | null>(null);
  const [edit, setEdit] = useState<AdminQuestion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = () => {
    const p = new URLSearchParams({ q, code, page: String(page), status: hiddenOnly ? "hidden" : "" });
    api<{ total: number; items: AdminQuestion[] }>(`/api/admin/questions?${p}`).then(setData).catch((e: unknown) => setError(e instanceof ApiError ? e.message : "Could not load items."));
  };
  useEffect(() => {
    const t = window.setTimeout(load, 250);
    return () => window.clearTimeout(t);
  }, [q, code, page, hiddenOnly]); // eslint-disable-line react-hooks/exhaustive-deps

  async function save() {
    if (!edit) return;
    setError(null);
    try {
      await api("/api/admin/questions", { method: "POST", body: JSON.stringify({ item: edit }) });
      setOk(`${edit.id} saved. Students see the change within a minute.`);
      setEdit(null);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The item could not be saved.");
    }
  }

  async function toggleHidden(item: AdminQuestion) {
    await api("/api/admin/questions/hide", { method: "POST", body: JSON.stringify({ id: item.id, hidden: !item.hidden }) }).catch(() => undefined);
    load();
  }

  async function exportExcel() {
    setBusy("Preparing Excel…");
    try {
      const XLSX = await import("xlsx");
      const all = await api<{ items: AdminQuestion[] }>("/api/admin/questions?all=1");
      const sheet = XLSX.utils.aoa_to_sheet([[...COLUMNS, "Hidden"], ...all.items.map((x) => [...toRow(x), x.hidden ? "Yes" : ""])]);
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, "Items");
      XLSX.writeFile(book, `Audeo-question-bank-${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch {
      setError("The Excel file could not be made.");
    } finally {
      setBusy(null);
    }
  }

  async function importExcel(file: File) {
    setError(null);
    setOk(null);
    setBusy("Reading Excel…");
    try {
      const XLSX = await import("xlsx");
      const book = XLSX.read(await file.arrayBuffer());
      const sheet = book.Sheets["Items"] ?? book.Sheets[book.SheetNames[0]!];
      if (!sheet) throw new Error("No sheet found.");
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      const rows = raw.map((r) => {
        const out: Record<string, unknown> = {};
        for (const [k, val] of Object.entries(r)) {
          const col = ALIASES[k.toLowerCase().replace(/[^a-z]/g, "")];
          if (col) out[col] = val;
        }
        return fromRow(out);
      }).filter((r) => r.id);
      if (!rows.length) throw new Error("No items found. The first row must have headings such as ID, Code, Chapter, Question, Option A … Answer.");
      let changed = 0;
      let unchanged = 0;
      const errors: string[] = [];
      for (let i = 0; i < rows.length; i += 50) {
        setBusy(`Uploading ${Math.min(i + 50, rows.length)} of ${rows.length}…`);
        const r = await api<{ changed: number; unchanged: number; errors: string[] }>("/api/admin/questions/import", { method: "POST", body: JSON.stringify({ items: rows.slice(i, i + 50) }) });
        changed += r.changed;
        unchanged += r.unchanged;
        errors.push(...r.errors);
      }
      setOk(`${changed} item${changed === 1 ? "" : "s"} added or updated, ${unchanged} unchanged.`);
      if (errors.length) setError(`${errors.length} row${errors.length === 1 ? "" : "s"} skipped: ${errors.slice(0, 5).join(" · ")}${errors.length > 5 ? " …" : ""}`);
      load();
    } catch (err) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : "The Excel file could not be read.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-5">
      <Card
        title="Question bank"
        actions={
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnGhost} onClick={() => void exportExcel()}>Download Excel</button>
            <label className={cn(btnPrimary, "cursor-pointer")}>
              Upload Excel
              <input type="file" accept=".xlsx,.xls" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importExcel(f); e.target.value = ""; }} />
            </label>
          </div>
        }
      >
        <p className="text-sm text-mute">
          Upload uses sheet <b>Items</b> with headings {COLUMNS.join(", ")}. Answer is A–D; Type is “Case-based” or “Knowledge”.
          Download first to get a file in the right format. Rows with a new ID are added; existing IDs are updated.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <input className={cn(input, "min-w-[220px] flex-1")} placeholder="Search by ID or words in the question" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />
          <select className={input} value={code} onChange={(e) => { setCode(e.target.value); setPage(0); }}>
            <option value="">All subjects</option>
            {SUBJECTS.map((s) => <option key={s.code} value={s.code}>{s.code} · {s.title}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={hiddenOnly} onChange={(e) => { setHiddenOnly(e.target.checked); setPage(0); }} /> Hidden only</label>
        </div>
        {busy && <p className="mt-3 text-sm text-mute" role="status">{busy}</p>}
        <Msg error={error} ok={ok} />
        <ul className="mt-4 divide-y">
          {data?.items.map((item) => (
            <li key={item.id} className={cn("py-3", item.hidden && "opacity-60")}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs text-mute">{item.id} · {item.code} Ch {item.chapter} · {item.difficulty} · {item.bloom}{item.caseBased ? " · case" : ""}{item.hidden ? " · HIDDEN" : ""}</p>
                  <p className="mt-0.5 text-sm font-semibold">{item.stem}</p>
                  <p className="mt-0.5 text-xs text-ok-ink">Key: {"ABCD"[item.answer]}. {item.options[item.answer]}</p>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" className={btnGhost} onClick={() => setEdit({ ...item, options: [...item.options] as unknown as Question["options"] })}>Edit</button>
                  <button type="button" className={btnGhost} onClick={() => void toggleHidden(item)}>{item.hidden ? "Unhide" : "Hide"}</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {data && (
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-mute">{data.total} items</span>
            <div className="flex gap-2">
              <button type="button" className={btnGhost} disabled={page === 0} onClick={() => setPage(page - 1)}>← Prev</button>
              <button type="button" className={btnGhost} disabled={(page + 1) * 25 >= data.total} onClick={() => setPage(page + 1)}>Next →</button>
            </div>
          </div>
        )}
      </Card>

      {edit && (
        <Card title={`Edit ${edit.id}`} actions={<button type="button" className={btnGhost} onClick={() => setEdit(null)}>Cancel</button>}>
          <div className="grid gap-3">
            <Field label="Question"><textarea className={cn(input, "h-auto py-2")} rows={3} value={edit.stem} onChange={(e) => setEdit({ ...edit, stem: e.target.value })} /></Field>
            <div className="grid gap-3 md:grid-cols-2">
              {edit.options.map((o, k) => (
                <Field key={k} label={`Option ${"ABCD"[k]}${k === edit.answer ? " (key)" : ""}`}>
                  <input className={cn(input, k === edit.answer && "border-ok")} value={o} onChange={(e) => { const opts = [...edit.options] as string[]; opts[k] = e.target.value; setEdit({ ...edit, options: opts as unknown as Question["options"] }); }} />
                </Field>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              <Field label="Answer key">
                <select className={input} value={edit.answer} onChange={(e) => setEdit({ ...edit, answer: Number(e.target.value) as Question["answer"] })}>
                  {[0, 1, 2, 3].map((k) => <option key={k} value={k}>{"ABCD"[k]}</option>)}
                </select>
              </Field>
              <Field label="Difficulty"><select className={input} value={edit.difficulty} onChange={(e) => setEdit({ ...edit, difficulty: e.target.value as Question["difficulty"] })}>{DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}</select></Field>
              <Field label="Bloom"><select className={input} value={edit.bloom} onChange={(e) => setEdit({ ...edit, bloom: e.target.value as Question["bloom"] })}>{BLOOMS.map((d) => <option key={d}>{d}</option>)}</select></Field>
              <Field label="Chapter"><input type="number" min={1} className={input} value={edit.chapter} onChange={(e) => setEdit({ ...edit, chapter: Number(e.target.value) })} /></Field>
              <Field label="Type"><select className={input} value={edit.caseBased ? "1" : "0"} onChange={(e) => setEdit({ ...edit, caseBased: e.target.value === "1" })}><option value="0">Knowledge</option><option value="1">Case-based</option></select></Field>
            </div>
            <Field label="Explanation"><textarea className={cn(input, "h-auto py-2")} rows={3} value={edit.why} onChange={(e) => setEdit({ ...edit, why: e.target.value })} /></Field>
            <Field label="Reference"><input className={input} value={edit.ref} onChange={(e) => setEdit({ ...edit, ref: e.target.value })} /></Field>
            <div><button type="button" className={btnPrimary} onClick={() => void save()}>Save item</button></div>
          </div>
        </Card>
      )}
    </div>
  );
}
