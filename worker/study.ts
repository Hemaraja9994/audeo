import { bank, questionById } from "./bank";
import { SUBJECTS, chapterTitle, subjectByCode } from "../lib/subjects";
import {
  MOCK_SECONDS_PER_ITEM,
  MOCK_SIZE,
  WEEKLY_QUESTION_COUNT,
  balancedPaper,
  buildProgress,
  dayKey,
  latestAttempts,
  matchingQuestions,
  marksFor,
  proportionalPaper,
  takeSession,
  toPublic,
  weekKey,
  weeklyQuestionIds,
} from "../lib/study";
import type {
  AttemptLite,
  Bloom,
  Difficulty,
  HistoryItem,
  MistakeItem,
  PracticeFilters,
  PublicQuestion,
  Question,
  SessionSize,
  VerifyResponse,
} from "../lib/types";
import { requireUser } from "./auth";
import type { Env, PaperRow } from "./env";
import { HttpError, json, str } from "./http";
import { roleOf } from "./roles";
import { getSettings } from "./settings";

type PaperMeta = { week?: string; testId?: string; title?: string; negative?: number; marks?: number; minutes?: number };

export function paperMeta(paper: Pick<PaperRow, "meta">): PaperMeta {
  try {
    const value = JSON.parse(paper.meta || "{}") as unknown;
    return value && typeof value === "object" ? (value as PaperMeta) : {};
  } catch {
    return {};
  }
}

export function paperLabel(paper: Pick<PaperRow, "kind" | "meta">): string {
  const meta = paperMeta(paper);
  switch (paper.kind) {
    case "mock":
      return "Mock exam";
    case "weekly":
      return meta.week ? `Weekly test ${meta.week}` : "Weekly test";
    case "test":
      return meta.title || "Scheduled test";
    case "learn":
      return "Chapter quiz";
    default:
      return "Practice";
  }
}

/** Whether a scheduled test's results are out. Other papers are always "released". */
export async function isReleased(env: Env, paper: Pick<PaperRow, "kind" | "meta">): Promise<boolean> {
  if (paper.kind !== "test") return true;
  const id = paperMeta(paper).testId;
  if (!id) return true;
  const row = await env.DB.prepare("SELECT results_released FROM scheduled_tests WHERE id = ?").bind(id).first<{ results_released: number }>();
  return !row || row.results_released === 1;
}

/**
 * Daily question limit (Admin → Settings). Protects the book's bank from being copied in bulk.
 * Coordinators and admins are not limited. Scheduled tests do not count.
 */
export async function chargeDraw(env: Env, user: { id: string; email: string }, count: number): Promise<void> {
  const { dailyCap } = await getSettings(env);
  if (!dailyCap || count <= 0) return;
  if ((await roleOf(env, user)) !== "student") return;
  const day = dayKey(new Date());
  const row = await env.DB.prepare("SELECT count FROM question_draws WHERE user_id = ? AND day = ?").bind(user.id, day).first<{ count: number }>();
  const used = row?.count ?? 0;
  if (used + count > dailyCap) {
    const left = Math.max(0, dailyCap - used);
    throw new HttpError(
      429,
      left
        ? `Daily limit: you can open ${left} more question${left === 1 ? "" : "s"} today. Choose a shorter session, or come back tomorrow.`
        : `You have reached today's limit of ${dailyCap} questions. It resets at midnight (India time).`
    );
  }
  await env.DB.prepare(
    "INSERT INTO question_draws (user_id, day, count) VALUES (?, ?, ?) ON CONFLICT(user_id, day) DO UPDATE SET count = count + excluded.count"
  )
    .bind(user.id, day, count)
    .run();
}

const SUBJECT_CODES = new Set(SUBJECTS.map((s) => s.code));

type SavedAnswers = Record<string, number>;

export function parseIdList(raw: string): string[] {
  const value = JSON.parse(raw) as unknown;
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new HttpError(500, "This session could not be read.");
  }
  return value as string[];
}

export function parseAnswers(raw: string | null): SavedAnswers {
  if (!raw) return {};
  const value = JSON.parse(raw) as unknown;
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: SavedAnswers = {};
  for (const [key, selected] of Object.entries(value)) {
    if (typeof selected === "number" && selected >= 0 && selected <= 3) out[key] = selected;
  }
  return out;
}

async function loadAttempts(env: Env, userId: string): Promise<AttemptLite[]> {
  const rows = await env.DB.prepare("SELECT question_id, correct, created_at FROM attempts WHERE user_id = ?")
    .bind(userId)
    .all<{ question_id: string; correct: number; created_at: string }>();
  return (rows.results ?? []).map((row) => ({
    questionId: row.question_id,
    correct: row.correct === 1,
    at: row.created_at,
  }));
}

function isDifficulty(value: string): value is Difficulty {
  switch (value) {
    case "Easy":
    case "Moderate":
    case "Difficult":
      return true;
    default:
      return false;
  }
}

function isBloom(value: string): value is Bloom {
  switch (value) {
    case "Remember":
    case "Understand":
    case "Apply":
    case "Analyse":
      return true;
    default:
      return false;
  }
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string").slice(0, 20);
}

function parseSize(value: unknown): SessionSize {
  const size = typeof value === "number" ? value : Number(value);
  if (size === 25 || size === 50) return size;
  return 10;
}

function parseTopics(value: unknown): string[] {
  return stringList(value).filter((topic) => topic === "vestibular" || topic === "tinnitus");
}

function parseFilters(body: Record<string, unknown>): PracticeFilters {
  const subjects = stringList(body.subjects).filter((code) => SUBJECT_CODES.has(code));
  const chapter = typeof body.chapter === "number" ? body.chapter : Number(body.chapter);
  const narrowed = Number.isInteger(chapter) && chapter > 0 ? subjects.slice(0, 1) : subjects;
  return {
    subjects: narrowed,
    difficulties: stringList(body.difficulties).filter(isDifficulty),
    blooms: stringList(body.blooms).filter(isBloom),
    topics: parseTopics(body.topics),
    caseBasedOnly: body.caseBasedOnly === true,
    unseenOnly: body.unseenOnly === true,
    mistakesOnly: body.mistakesOnly === true,
    size: parseSize(body.size),
  };
}

function questionsFor(ids: readonly string[]): Question[] {
  const found: Question[] = [];
  for (const id of ids) {
    const question = questionById(id);
    if (question) found.push(question);
  }
  return found;
}

export async function insertPaper(
  env: Env,
  userId: string,
  kind: string,
  ids: readonly string[],
  meta: Record<string, unknown>,
  timeLimitSec: number | null
): Promise<PaperRow> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO papers (
      id, user_id, kind, question_ids, meta, answers_json, started_at, submitted_at, score, total, time_limit_sec, time_used_sec
    ) VALUES (?, ?, ?, ?, ?, '{}', ?, NULL, NULL, NULL, ?, NULL)`
  )
    .bind(id, userId, kind, JSON.stringify(ids), JSON.stringify(meta), now, timeLimitSec)
    .run();
  const row = await env.DB.prepare("SELECT * FROM papers WHERE id = ?").bind(id).first<PaperRow>();
  if (!row) throw new HttpError(500, "The session could not be started.");
  return row;
}

export function remainingSec(paper: PaperRow): number | null {
  if (!paper.time_limit_sec) return null;
  const used = Math.floor((Date.now() - Date.parse(paper.started_at)) / 1000);
  return Math.max(0, paper.time_limit_sec - used);
}

export function present(paper: PaperRow, reveal: "open" | "answered" | "all", released = true) {
  const meta = paperMeta(paper);
  const hideResult = paper.kind === "test" && !released;
  if (hideResult) reveal = "open";
  const ids = parseIdList(paper.question_ids);
  const saved = parseAnswers(paper.answers_json);
  const questions: PublicQuestion[] = questionsFor(ids).map(toPublic);
  const review = ids.map((id) => {
    const question = questionById(id);
    const selected = saved[id];
    const has = typeof selected === "number";
    const show = reveal === "all" || (reveal === "answered" && has);
    if (!question) return { questionId: id, selected: has ? selected : null };
    if (!show) return { questionId: id, selected: has ? selected : null };
    return {
      questionId: id,
      selected: has ? selected : null,
      correct: has ? selected === question.answer : false,
      answer: question.answer,
      why: question.why,
      ref: question.ref,
    };
  });
  const correctCount = review.filter((item) => "correct" in item && item.correct).length;
  return {
    id: paper.id,
    kind: paper.kind,
    label: paperLabel(paper),
    marks: hideResult ? null : typeof meta.marks === "number" ? meta.marks : paper.score,
    negative: meta.negative ?? 0,
    released: !hideResult,
    submitted: Boolean(paper.submitted_at),
    timeLimitSec: paper.time_limit_sec,
    remainingSec: paper.submitted_at ? 0 : remainingSec(paper),
    score: hideResult ? null : paper.score,
    total: paper.total ?? ids.length,
    timeUsedSec: paper.time_used_sec,
    correctSoFar: hideResult ? 0 : correctCount,
    questions,
    review,
  };
}

async function show(env: Env, paper: PaperRow, reveal: "open" | "answered" | "all") {
  return present(paper, reveal, await isReleased(env, paper));
}

export async function ownPaper(env: Env, userId: string, paperId: string): Promise<PaperRow> {
  const paper = await env.DB.prepare("SELECT * FROM papers WHERE id = ? AND user_id = ?").bind(paperId, userId).first<PaperRow>();
  if (!paper) throw new HttpError(404, "That session could not be found.");
  return paper;
}

export async function scoreAndClose(
  env: Env,
  user: { id: string },
  paper: PaperRow,
  answers: SavedAnswers,
  recordAttempts: boolean
): Promise<PaperRow> {
  const ids = parseIdList(paper.question_ids);
  let score = 0;
  let wrong = 0;
  const now = new Date().toISOString();
  const used = Math.max(0, Math.round((Date.now() - Date.parse(paper.started_at)) / 1000));
  const timeUsed = paper.time_limit_sec ? Math.min(used, paper.time_limit_sec) : used;
  const statements = [];
  for (const id of ids) {
    const question = questionById(id);
    const selected = answers[id];
    if (!question || typeof selected !== "number") continue;
    const correct = selected === question.answer;
    if (correct) score += 1;
    else wrong += 1;
    statements.push(
      env.DB.prepare(
        "INSERT INTO attempts (id, user_id, paper_id, question_id, selected, correct, mode, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(crypto.randomUUID(), user.id, paper.id, id, selected, correct ? 1 : 0, paper.kind, now)
    );
  }
  const meta = paperMeta(paper);
  const marks = marksFor(score, wrong, meta.negative ?? 0);
  const updated = await env.DB.prepare(
    `UPDATE papers SET answers_json = ?, submitted_at = ?, score = ?, total = ?, time_used_sec = ?, meta = ?
     WHERE id = ? AND user_id = ? AND submitted_at IS NULL`
  )
    .bind(JSON.stringify(answers), now, score, ids.length, timeUsed, JSON.stringify({ ...meta, marks }), paper.id, user.id)
    .run();
  if (!updated.meta.changes) throw new HttpError(400, "This paper was already submitted.");
  if (recordAttempts && statements.length) await env.DB.batch(statements);
  return ownPaper(env, user.id, paper.id);
}

export async function previewPractice(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const filters = parseFilters(body);
  const attempts = latestAttempts(await loadAttempts(env, user.id));
  let pool = matchingQuestions(bank(), filters, attempts);
  const chapter = Number(body.chapter);
  if (Number.isInteger(chapter) && chapter > 0) pool = pool.filter((item) => item.chapter === chapter);
  return json({ matchCount: pool.length, sessionSize: Math.min(filters.size, pool.length) });
}

export async function startPractice(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const filters = parseFilters(body);
  const kind = str(body.kind) === "learn" ? "learn" : "practice";
  const attempts = latestAttempts(await loadAttempts(env, user.id));
  let pool = matchingQuestions(bank(), filters, attempts);
  const chapter = Number(body.chapter);
  if (Number.isInteger(chapter) && chapter > 0) pool = pool.filter((item) => item.chapter === chapter);
  if (!pool.length) throw new HttpError(400, "No items match those filters. Clear one and try again.");
  const chosen = takeSession(pool, filters.size, crypto.randomUUID());
  const minutes = Number(body.minutes);
  const timeLimit = kind === "practice" && Number.isInteger(minutes) && minutes > 0 && minutes <= 180 ? minutes * 60 : null;
  await chargeDraw(env, user, chosen.length);
  const paper = await insertPaper(env, user.id, kind, chosen.map((item) => item.id), { filters, chapter, minutes: timeLimit ? minutes : undefined }, timeLimit);
  return json({ paper: present(paper, "answered") });
}

export async function answerPractice(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const paper = await ownPaper(env, user.id, str(body.paperId));
  if (paper.kind !== "practice" && paper.kind !== "learn") throw new HttpError(400, "Open a practice session first.");
  if (paper.submitted_at) throw new HttpError(400, "This session is already finished.");
  if (remainingSec(paper) === 0) {
    const closed = await scoreAndClose(env, user, paper, parseAnswers(paper.answers_json), false);
    return json({ paper: present(closed, "all"), expired: true });
  }
  const questionId = str(body.questionId);
  const selected = body.selected;
  if (typeof selected !== "number" || selected < 0 || selected > 3) throw new HttpError(400, "Choose one of the four options.");
  const question = questionById(questionId);
  const ids = parseIdList(paper.question_ids);
  if (!question || !ids.includes(questionId)) throw new HttpError(404, "That item is not in this session.");
  const answers = parseAnswers(paper.answers_json);
  if (typeof answers[questionId] !== "number") {
    answers[questionId] = selected;
    const correct = selected === question.answer;
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare("UPDATE papers SET answers_json = ? WHERE id = ? AND user_id = ?").bind(JSON.stringify(answers), paper.id, user.id),
      env.DB.prepare(
        "INSERT INTO attempts (id, user_id, paper_id, question_id, selected, correct, mode, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(crypto.randomUUID(), user.id, paper.id, questionId, selected, correct ? 1 : 0, paper.kind, now),
    ]);
  }
  const fresh = await ownPaper(env, user.id, paper.id);
  const shown = present(fresh, "answered");
  const item = shown.review.find((entry) => entry.questionId === questionId);
  return json({ paper: shown, result: item });
}

export async function finishPractice(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const paper = await ownPaper(env, user.id, str(body.paperId));
  if (paper.kind !== "practice" && paper.kind !== "learn") throw new HttpError(400, "Open a practice session first.");
  if (paper.submitted_at) return json({ paper: present(paper, "all") });
  const closed = await scoreAndClose(env, user, paper, parseAnswers(paper.answers_json), false);
  return json({ paper: present(closed, "all") });
}

export async function startMock(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  let existing = await env.DB.prepare(
    "SELECT * FROM papers WHERE user_id = ? AND kind = 'mock' AND submitted_at IS NULL ORDER BY started_at DESC LIMIT 1"
  )
    .bind(user.id)
    .first<PaperRow>();
  if (existing && body.fresh === true) {
    await env.DB.prepare("DELETE FROM papers WHERE id = ? AND user_id = ? AND submitted_at IS NULL").bind(existing.id, user.id).run();
    existing = null;
  }
  if (existing) {
    const left = remainingSec(existing);
    if (left === 0) {
      const closed = await scoreAndClose(env, user, existing, parseAnswers(existing.answers_json), true);
      return json({ paper: present(closed, "all"), expired: true });
    }
    return json({ paper: present(existing, "open") });
  }
  const settings = await getSettings(env);
  const quick = body.quick === true;
  const size = Math.min(quick ? MOCK_SIZE : settings.mockCount, bank().length);
  const seconds = quick ? size * MOCK_SECONDS_PER_ITEM : settings.mockMinutes * 60;
  const chosen = quick ? balancedPaper(bank(), crypto.randomUUID(), size) : proportionalPaper(bank(), crypto.randomUUID(), size);
  await chargeDraw(env, user, chosen.length);
  const paper = await insertPaper(
    env,
    user.id,
    "mock",
    chosen.map((item) => item.id),
    { negative: quick ? 0 : settings.mockNegative, minutes: Math.round(seconds / 60) },
    seconds
  );
  return json({ paper: present(paper, "open") });
}

export async function saveMock(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const paper = await ownPaper(env, user.id, str(body.paperId));
  if (!isExamKind(paper.kind)) throw new HttpError(400, "This session does not save drafts.");
  if (paper.submitted_at) throw new HttpError(400, "This paper was already submitted.");
  const left = remainingSec(paper);
  if (left === 0) {
    const closed = await scoreAndClose(env, user, paper, parseAnswers(paper.answers_json), true);
    return json({ paper: await show(env, closed, "all"), expired: true });
  }
  const ids = new Set(parseIdList(paper.question_ids));
  const incoming = body.answers;
  const answers: SavedAnswers = {};
  if (incoming && typeof incoming === "object" && !Array.isArray(incoming)) {
    for (const [key, selected] of Object.entries(incoming)) {
      if (!ids.has(key) || typeof selected !== "number" || selected < 0 || selected > 3) continue;
      answers[key] = selected;
    }
  }
  await env.DB.prepare("UPDATE papers SET answers_json = ? WHERE id = ? AND user_id = ? AND submitted_at IS NULL")
    .bind(JSON.stringify(answers), paper.id, user.id)
    .run();
  const fresh = await ownPaper(env, user.id, paper.id);
  return json({ paper: present(fresh, "open") });
}

export async function submitExam(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const paper = await ownPaper(env, user.id, str(body.paperId));
  if (!isExamKind(paper.kind)) throw new HttpError(400, "This session is not an exam.");
  if (paper.submitted_at) return json({ paper: await show(env, paper, "all") });
  const ids = new Set(parseIdList(paper.question_ids));
  const answers = parseAnswers(paper.answers_json);
  const incoming = body.answers;
  if (incoming && typeof incoming === "object" && !Array.isArray(incoming)) {
    for (const [key, selected] of Object.entries(incoming)) {
      if (ids.has(key) && typeof selected === "number" && selected >= 0 && selected <= 3) answers[key] = selected;
    }
  }
  const closed = await scoreAndClose(env, user, paper, answers, true);
  return json({ paper: await show(env, closed, "all") });
}

function isExamKind(kind: string): boolean {
  return kind === "mock" || kind === "weekly" || kind === "test";
}

export async function weeklyStatus(request: Request, env: Env): Promise<Response> {
  const user = await requireUser(request, env);
  const week = weekKey(new Date());
  const rows = await env.DB.prepare(
    "SELECT * FROM papers WHERE user_id = ? AND kind = 'weekly' ORDER BY started_at DESC LIMIT 40"
  )
    .bind(user.id)
    .all<PaperRow>();
  const current = (rows.results ?? []).find((row) => {
    try {
      const meta = JSON.parse(row.meta || "{}") as { week?: string };
      return meta.week === week;
    } catch {
      return false;
    }
  });
  if (!current) {
    return json({
      week,
      size: Math.min(WEEKLY_QUESTION_COUNT, bank().length),
      started: false,
      submitted: false,
    });
  }
  return json({
    week,
    size: parseIdList(current.question_ids).length,
    started: true,
    submitted: Boolean(current.submitted_at),
    paper: present(current, current.submitted_at ? "all" : "open"),
  });
}

export async function startWeekly(request: Request, env: Env): Promise<Response> {
  const user = await requireUser(request, env);
  const week = weekKey(new Date());
  const rows = await env.DB.prepare("SELECT * FROM papers WHERE user_id = ? AND kind = 'weekly' ORDER BY started_at DESC LIMIT 40")
    .bind(user.id)
    .all<PaperRow>();
  const current = (rows.results ?? []).find((row) => {
    try {
      return (JSON.parse(row.meta || "{}") as { week?: string }).week === week;
    } catch {
      return false;
    }
  });
  if (current) return json({ paper: present(current, current.submitted_at ? "all" : "open") });
  const ids = weeklyQuestionIds(bank(), week);
  await chargeDraw(env, user, ids.length);
  const paper = await insertPaper(env, user.id, "weekly", ids, { week }, null);
  return json({ paper: present(paper, "open") });
}

export async function getPaper(request: Request, env: Env, paperId: string): Promise<Response> {
  const user = await requireUser(request, env);
  const paper = await ownPaper(env, user.id, paperId);
  if (!paper.submitted_at && remainingSec(paper) === 0) {
    const closed = await scoreAndClose(env, user, paper, parseAnswers(paper.answers_json), isExamKind(paper.kind));
    return json({ paper: await show(env, closed, "all"), expired: true });
  }
  const reveal = paper.submitted_at ? "all" : paper.kind === "practice" || paper.kind === "learn" ? "answered" : "open";
  return json({ paper: await show(env, paper, reveal) });
}

export async function progress(request: Request, env: Env): Promise<Response> {
  const user = await requireUser(request, env);
  const attempts = await loadAttempts(env, user.id);
  const week = weekKey(new Date());
  const weeklyRows = await env.DB.prepare(
    "SELECT score, total, submitted_at, meta FROM papers WHERE user_id = ? AND kind = 'weekly' ORDER BY started_at DESC LIMIT 40"
  )
    .bind(user.id)
    .all<{ score: number | null; total: number | null; submitted_at: string | null; meta: string | null }>();
  let weekly = { submitted: false, score: null as number | null, total: null as number | null };
  for (const row of weeklyRows.results ?? []) {
    try {
      const meta = JSON.parse(row.meta || "{}") as { week?: string };
      if (meta.week === week) {
        weekly = { submitted: Boolean(row.submitted_at), score: row.score, total: row.total };
        break;
      }
    } catch {
      continue;
    }
  }
  const lastMock = await env.DB.prepare(
    "SELECT score, total, submitted_at FROM papers WHERE user_id = ? AND kind = 'mock' AND submitted_at IS NOT NULL ORDER BY submitted_at DESC LIMIT 1"
  )
    .bind(user.id)
    .first<{ score: number; total: number; submitted_at: string }>();
  const flags = await env.DB.prepare("SELECT question_id FROM flags WHERE user_id = ?").bind(user.id).all<{ question_id: string }>();
  return json(
    buildProgress({
      bank: bank(),
      attempts,
      today: dayKey(new Date()),
      week,
      weekly,
      lastMock: lastMock ? { score: lastMock.score, total: lastMock.total, at: lastMock.submitted_at } : null,
      flagged: (flags.results ?? []).map((row) => row.question_id),
    })
  );
}

export async function setFlag(request: Request, env: Env, body: Record<string, unknown>, flagged: boolean): Promise<Response> {
  const user = await requireUser(request, env);
  const questionId = str(body.questionId);
  if (!questionById(questionId)) throw new HttpError(404, "That item could not be found.");
  if (flagged) {
    await env.DB.prepare("INSERT INTO flags (user_id, question_id, created_at) VALUES (?, ?, ?) ON CONFLICT(user_id, question_id) DO NOTHING")
      .bind(user.id, questionId, new Date().toISOString())
      .run();
  } else {
    await env.DB.prepare("DELETE FROM flags WHERE user_id = ? AND question_id = ?").bind(user.id, questionId).run();
  }
  return json({ questionId, flagged });
}

/* ── History, mistakes, verification and reporting a faulty item ── */

export async function history(request: Request, env: Env): Promise<Response> {
  const user = await requireUser(request, env);
  const rows = await env.DB.prepare(
    "SELECT * FROM papers WHERE user_id = ? ORDER BY started_at DESC LIMIT 300"
  )
    .bind(user.id)
    .all<PaperRow>();
  const testIds = new Set<string>();
  for (const row of rows.results ?? []) {
    const id = row.kind === "test" ? paperMeta(row).testId : undefined;
    if (id) testIds.add(id);
  }
  const released = new Map<string, boolean>();
  for (const id of testIds) {
    const t = await env.DB.prepare("SELECT results_released FROM scheduled_tests WHERE id = ?").bind(id).first<{ results_released: number }>();
    released.set(id, !t || t.results_released === 1);
  }
  const items: HistoryItem[] = (rows.results ?? []).map((row) => {
    const meta = paperMeta(row);
    const ok = row.kind !== "test" || released.get(meta.testId ?? "") !== false;
    return {
      id: row.id,
      kind: row.kind,
      label: paperLabel(row),
      startedAt: row.started_at,
      submittedAt: row.submitted_at,
      score: ok ? row.score : null,
      total: row.total ?? parseIdList(row.question_ids).length,
      marks: ok ? (typeof meta.marks === "number" ? meta.marks : row.score) : null,
      timeUsedSec: row.time_used_sec,
      released: ok,
    };
  });
  return json({ items });
}

export async function mistakes(request: Request, env: Env): Promise<Response> {
  const user = await requireUser(request, env);
  const rows = await env.DB.prepare("SELECT question_id, correct, selected, created_at, mode FROM attempts WHERE user_id = ?")
    .bind(user.id)
    .all<{ question_id: string; correct: number; selected: number; created_at: string; mode: string }>();
  // Attempts from unreleased scheduled tests must not reveal the key.
  const latest = new Map<string, { correct: boolean; selected: number; at: string; mode: string }>();
  for (const row of [...(rows.results ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    latest.set(row.question_id, { correct: row.correct === 1, selected: row.selected, at: row.created_at, mode: row.mode });
  }
  const pending = await env.DB.prepare(
    `SELECT p.question_ids FROM papers p JOIN scheduled_tests t ON t.id = json_extract(p.meta, '$.testId')
      WHERE p.user_id = ? AND p.kind = 'test' AND t.results_released = 0`
  )
    .bind(user.id)
    .all<{ question_ids: string }>();
  const locked = new Set((pending.results ?? []).flatMap((row) => parseIdList(row.question_ids)));
  const items: MistakeItem[] = [];
  for (const [id, a] of latest) {
    if (a.correct || locked.has(id)) continue;
    const q = questionById(id);
    if (!q) continue;
    items.push({
      id: q.id,
      code: q.code,
      subject: subjectByCode(q.code)?.title ?? q.code,
      chapter: q.chapter,
      chapterTitle: chapterTitle(q.code, q.chapter),
      stem: q.stem,
      options: q.options,
      selected: a.selected,
      answer: q.answer,
      why: q.why,
      ref: q.ref,
      at: a.at,
    });
  }
  items.sort((a, b) => a.code.localeCompare(b.code) || a.chapter - b.chapter || b.at.localeCompare(a.at));
  return json({ total: items.length, items: items.slice(0, 300) });
}

/** Public: anyone with the scorecard's QR link can confirm it is genuine. Shows only name and result. */
export async function verify(request: Request, env: Env): Promise<Response> {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/.test(id)) return json({ valid: false } satisfies VerifyResponse);
  const row = await env.DB.prepare(
    "SELECT p.*, u.name AS student FROM papers p JOIN users u ON u.id = p.user_id WHERE p.id = ? AND p.submitted_at IS NOT NULL"
  )
    .bind(id)
    .first<PaperRow & { student: string }>();
  if (!row || !isExamKind(row.kind) || !(await isReleased(env, row))) return json({ valid: false } satisfies VerifyResponse);
  const meta = paperMeta(row);
  return json({
    valid: true,
    name: row.student,
    label: paperLabel(row),
    submittedAt: row.submitted_at ?? undefined,
    score: row.score ?? 0,
    total: row.total ?? 0,
    marks: typeof meta.marks === "number" ? meta.marks : row.score,
    timeUsedSec: row.time_used_sec,
  } satisfies VerifyResponse);
}

const REASONS = new Set(["Wrong answer key", "Two options are correct", "Typo or unclear wording", "Explanation is wrong", "Out of syllabus", "Other"]);

export async function reportItem(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const questionId = str(body.questionId);
  if (!questionById(questionId)) throw new HttpError(404, "That item could not be found.");
  const reason = REASONS.has(str(body.reason)) ? str(body.reason) : "Other";
  const note = str(body.note).slice(0, 600);
  const dupe = await env.DB.prepare("SELECT id FROM question_reports WHERE user_id = ? AND question_id = ? AND status = 'open'")
    .bind(user.id, questionId)
    .first();
  if (!dupe) {
    await env.DB.prepare(
      "INSERT INTO question_reports (id, user_id, question_id, reason, note, status, created_at) VALUES (?, ?, ?, ?, ?, 'open', ?)"
    )
      .bind(crypto.randomUUID(), user.id, questionId, reason, note || null, new Date().toISOString())
      .run();
  }
  return json({ ok: true });
}
