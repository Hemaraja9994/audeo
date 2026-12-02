import { bank, questionById } from "./bank";
import { proportionalPaper } from "../lib/study";
import { SUBJECTS } from "../lib/subjects";
import type { StudentTest } from "../lib/types";
import { requireUser } from "./auth";
import type { Env, PaperRow } from "./env";
import { HttpError, json, str } from "./http";
import { requireStaff } from "./roles";
import { insertPaper, ownPaper, paperMeta, parseAnswers, parseIdList, present, remainingSec, scoreAndClose } from "./study";

export type TestRow = {
  id: string;
  title: string;
  question_ids: string;
  opens_at: string;
  closes_at: string;
  minutes: number;
  negative: number;
  access_code: string | null;
  results_released: number;
  created_by: string;
  created_at: string;
};

function stateOf(t: TestRow, now = Date.now()): StudentTest["state"] {
  if (now < Date.parse(t.opens_at)) return "upcoming";
  if (now > Date.parse(t.closes_at)) return "closed";
  return "open";
}

/* ── Students ── */

export async function listTests(request: Request, env: Env): Promise<Response> {
  const user = await requireUser(request, env);
  const since = new Date(Date.now() - 60 * 86400000).toISOString();
  const tests = await env.DB.prepare("SELECT * FROM scheduled_tests WHERE closes_at > ? ORDER BY opens_at ASC LIMIT 50").bind(since).all<TestRow>();
  const papers = await env.DB.prepare("SELECT id, meta, submitted_at FROM papers WHERE user_id = ? AND kind = 'test'")
    .bind(user.id)
    .all<{ id: string; meta: string | null; submitted_at: string | null }>();
  const mine = new Map<string, { id: string; submitted: boolean }>();
  for (const p of papers.results ?? []) {
    const testId = paperMeta(p).testId;
    if (testId) mine.set(testId, { id: p.id, submitted: Boolean(p.submitted_at) });
  }
  const items: StudentTest[] = (tests.results ?? []).map((t) => ({
    id: t.id,
    title: t.title,
    opensAt: t.opens_at,
    closesAt: t.closes_at,
    minutes: t.minutes,
    size: parseIdList(t.question_ids).length,
    negative: t.negative,
    needsCode: Boolean(t.access_code),
    state: stateOf(t),
    paperId: mine.get(t.id)?.id ?? null,
    submitted: mine.get(t.id)?.submitted ?? false,
    released: t.results_released === 1,
  }));
  return json({ items });
}

/** One attempt per student, inside the window. The timer is the shorter of the test length and the time left in the window. */
export async function startTest(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const test = await env.DB.prepare("SELECT * FROM scheduled_tests WHERE id = ?").bind(str(body.testId)).first<TestRow>();
  if (!test) throw new HttpError(404, "That test could not be found.");
  const existing = await env.DB.prepare(
    "SELECT * FROM papers WHERE user_id = ? AND kind = 'test' AND json_extract(meta, '$.testId') = ? LIMIT 1"
  )
    .bind(user.id, test.id)
    .first<PaperRow>();
  const released = test.results_released === 1;
  if (existing) {
    if (!existing.submitted_at && remainingSec(existing) === 0) {
      const closed = await scoreAndClose(env, user, existing, parseAnswers(existing.answers_json), true);
      return json({ paper: present(closed, "all", released), expired: true });
    }
    return json({ paper: present(existing, existing.submitted_at ? "all" : "open", released) });
  }
  const state = stateOf(test);
  if (state === "upcoming") throw new HttpError(400, "This test has not opened yet.");
  if (state === "closed") throw new HttpError(400, "This test has closed.");
  if (test.access_code && str(body.code).trim().toLowerCase() !== test.access_code.toLowerCase()) {
    throw new HttpError(403, "That access code is not right. Ask your coordinator.");
  }
  const windowLeft = Math.floor((Date.parse(test.closes_at) - Date.now()) / 1000);
  const seconds = Math.max(60, Math.min(test.minutes * 60, windowLeft));
  const ids = parseIdList(test.question_ids).filter((id) => questionById(id));
  const paper = await insertPaper(env, user.id, "test", ids, { testId: test.id, title: test.title, negative: test.negative, minutes: test.minutes }, seconds);
  return json({ paper: present(paper, "open", released) });
}

/* ── Coordinators ── */

function iso(value: unknown, label: string): string {
  const t = Date.parse(str(value));
  if (!Number.isFinite(t)) throw new HttpError(400, `Enter a valid ${label}.`);
  return new Date(t).toISOString();
}

export async function adminListTests(request: Request, env: Env): Promise<Response> {
  await requireStaff(request, env);
  const rows = await env.DB.prepare(
    `SELECT t.*, (SELECT COUNT(*) FROM papers p WHERE p.kind = 'test' AND json_extract(p.meta, '$.testId') = t.id) AS started,
            (SELECT COUNT(*) FROM papers p WHERE p.kind = 'test' AND json_extract(p.meta, '$.testId') = t.id AND p.submitted_at IS NOT NULL) AS submitted
       FROM scheduled_tests t ORDER BY t.opens_at DESC LIMIT 200`
  ).all<TestRow & { started: number; submitted: number }>();
  return json({
    items: (rows.results ?? []).map((t) => ({
      id: t.id,
      title: t.title,
      opensAt: t.opens_at,
      closesAt: t.closes_at,
      minutes: t.minutes,
      negative: t.negative,
      accessCode: t.access_code,
      size: parseIdList(t.question_ids).length,
      released: t.results_released === 1,
      state: stateOf(t),
      started: t.started,
      submitted: t.submitted,
    })),
  });
}

export async function adminCreateTest(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const { user } = await requireStaff(request, env);
  const title = str(body.title).trim().slice(0, 120);
  if (!title) throw new HttpError(400, "Give the test a title.");
  const opensAt = iso(body.opensAt, "opening time");
  const closesAt = iso(body.closesAt, "closing time");
  if (closesAt <= opensAt) throw new HttpError(400, "The closing time must be after the opening time.");
  const minutes = Math.round(Number(body.minutes));
  if (!(minutes >= 5 && minutes <= 300)) throw new HttpError(400, "Test length must be 5 to 300 minutes.");
  const count = Math.round(Number(body.count));
  if (!(count >= 5 && count <= 200)) throw new HttpError(400, "A test needs 5 to 200 items.");
  const negative = Math.min(1, Math.max(0, Number(body.negative) || 0));
  const codes = new Set(SUBJECTS.map((s) => s.code));
  const subjects = Array.isArray(body.subjects) ? body.subjects.filter((c): c is string => typeof c === "string" && codes.has(c)) : [];
  const pool = subjects.length ? bank().filter((q) => subjects.includes(q.code)) : bank();
  if (pool.length < count) throw new HttpError(400, `Only ${pool.length} items match those subjects.`);
  const ids = proportionalPaper(pool, crypto.randomUUID(), count).map((q) => q.id);
  const code = str(body.accessCode).trim().slice(0, 40) || null;
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO scheduled_tests (id, title, question_ids, opens_at, closes_at, minutes, negative, access_code, results_released, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
  )
    .bind(id, title, JSON.stringify(ids), opensAt, closesAt, minutes, negative, code, user.id, new Date().toISOString())
    .run();
  return json({ id });
}

export async function adminUpdateTest(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  await requireStaff(request, env);
  const id = str(body.id);
  const test = await env.DB.prepare("SELECT * FROM scheduled_tests WHERE id = ?").bind(id).first<TestRow>();
  if (!test) throw new HttpError(404, "That test could not be found.");
  if (body.action === "release" || body.action === "hide") {
    await env.DB.prepare("UPDATE scheduled_tests SET results_released = ? WHERE id = ?").bind(body.action === "release" ? 1 : 0, id).run();
  } else if (body.action === "close") {
    await env.DB.prepare("UPDATE scheduled_tests SET closes_at = ? WHERE id = ?").bind(new Date().toISOString(), id).run();
  } else if (body.action === "delete") {
    const used = await env.DB.prepare("SELECT COUNT(*) AS n FROM papers WHERE kind = 'test' AND json_extract(meta, '$.testId') = ?")
      .bind(id)
      .first<{ n: number }>();
    if (used && used.n > 0) throw new HttpError(400, "Students have already started this test. Close it instead of deleting it.");
    await env.DB.prepare("DELETE FROM scheduled_tests WHERE id = ?").bind(id).run();
  } else {
    throw new HttpError(400, "Unknown action.");
  }
  return json({ ok: true });
}

/** Ranked results plus item analysis (difficulty index, discrimination index, option spread). */
export async function adminTestResults(request: Request, env: Env): Promise<Response> {
  await requireStaff(request, env);
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const test = await env.DB.prepare("SELECT * FROM scheduled_tests WHERE id = ?").bind(id).first<TestRow>();
  if (!test) throw new HttpError(404, "That test could not be found.");
  const rows = await env.DB.prepare(
    `SELECT p.*, u.name AS student, u.email AS email FROM papers p JOIN users u ON u.id = p.user_id
      WHERE p.kind = 'test' AND json_extract(p.meta, '$.testId') = ? AND p.submitted_at IS NOT NULL`
  )
    .bind(id)
    .all<PaperRow & { student: string; email: string }>();
  const papers = (rows.results ?? []).map((p) => {
    const meta = paperMeta(p);
    return { p, marks: typeof meta.marks === "number" ? meta.marks : (p.score ?? 0), answers: parseAnswers(p.answers_json) };
  });
  papers.sort((a, b) => b.marks - a.marks || (a.p.time_used_sec ?? 0) - (b.p.time_used_sec ?? 0));
  let rank = 0;
  let prev: number | null = null;
  const ranked = papers.map((x, i) => {
    if (x.marks !== prev) rank = i + 1;
    prev = x.marks;
    return {
      rank,
      name: x.p.student,
      email: x.p.email,
      score: x.p.score ?? 0,
      total: x.p.total ?? 0,
      marks: x.marks,
      timeUsedSec: x.p.time_used_sec,
      submittedAt: x.p.submitted_at,
    };
  });

  const ids = parseIdList(test.question_ids);
  const n = papers.length;
  const g = Math.max(1, Math.round(n * 0.27));
  const upper = papers.slice(0, g);
  const lower = papers.slice(-g);
  const items = ids.map((qid, index) => {
    const q = questionById(qid);
    const spread = [0, 0, 0, 0];
    let blank = 0;
    let right = 0;
    for (const x of papers) {
      const sel = x.answers[qid];
      if (typeof sel === "number") {
        spread[sel] = (spread[sel] ?? 0) + 1;
        if (q && sel === q.answer) right += 1;
      } else blank += 1;
    }
    const ok = (list: typeof papers) => list.filter((x) => q && x.answers[qid] === q.answer).length;
    return {
      n: index + 1,
      id: qid,
      code: q?.code ?? "",
      stem: q?.stem ?? "(item removed)",
      answer: q?.answer ?? -1,
      spread,
      blank,
      difficulty: n ? Math.round((right / n) * 100) : null,
      discrimination: n >= 4 ? Math.round(((ok(upper) - ok(lower)) / g) * 100) / 100 : null,
    };
  });
  return json({
    test: { id: test.id, title: test.title, opensAt: test.opens_at, closesAt: test.closes_at, size: ids.length, negative: test.negative, released: test.results_released === 1 },
    ranked,
    items,
  });
}

