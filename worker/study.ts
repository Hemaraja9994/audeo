import { QUESTIONS, questionById } from "../lib/bank";
import { SUBJECTS } from "../lib/subjects";
import {
  MOCK_SECONDS_PER_ITEM,
  MOCK_SIZE,
  WEEKLY_QUESTION_COUNT,
  balancedPaper,
  buildProgress,
  dayKey,
  latestAttempts,
  matchingQuestions,
  takeSession,
  toPublic,
  weekKey,
  weeklyQuestionIds,
} from "../lib/study";
import type { AttemptLite, Bloom, Difficulty, PracticeFilters, PublicQuestion, Question, SessionSize } from "../lib/types";
import { requireUser } from "./auth";
import type { Env, PaperRow } from "./env";
import { HttpError, json, str } from "./http";

const SUBJECT_CODES = new Set(SUBJECTS.map((s) => s.code));

type SavedAnswers = Record<string, number>;

function parseIdList(raw: string): string[] {
  const value = JSON.parse(raw) as unknown;
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new HttpError(500, "This session could not be read.");
  }
  return value as string[];
}

function parseAnswers(raw: string | null): SavedAnswers {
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

function parseFilters(body: Record<string, unknown>): PracticeFilters {
  const subjects = stringList(body.subjects).filter((code) => SUBJECT_CODES.has(code));
  const chapter = typeof body.chapter === "number" ? body.chapter : Number(body.chapter);
  const narrowed = Number.isInteger(chapter) && chapter > 0 ? subjects.slice(0, 1) : subjects;
  return {
    subjects: narrowed,
    difficulties: stringList(body.difficulties).filter(isDifficulty),
    blooms: stringList(body.blooms).filter(isBloom),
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

async function insertPaper(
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

function remainingSec(paper: PaperRow): number | null {
  if (!paper.time_limit_sec) return null;
  const used = Math.floor((Date.now() - Date.parse(paper.started_at)) / 1000);
  return Math.max(0, paper.time_limit_sec - used);
}

function present(paper: PaperRow, reveal: "open" | "answered" | "all") {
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
    submitted: Boolean(paper.submitted_at),
    timeLimitSec: paper.time_limit_sec,
    remainingSec: paper.submitted_at ? 0 : remainingSec(paper),
    score: paper.score,
    total: paper.total ?? ids.length,
    timeUsedSec: paper.time_used_sec,
    correctSoFar: correctCount,
    questions,
    review,
  };
}

async function ownPaper(env: Env, userId: string, paperId: string): Promise<PaperRow> {
  const paper = await env.DB.prepare("SELECT * FROM papers WHERE id = ? AND user_id = ?").bind(paperId, userId).first<PaperRow>();
  if (!paper) throw new HttpError(404, "That session could not be found.");
  return paper;
}

async function scoreAndClose(
  env: Env,
  user: { id: string },
  paper: PaperRow,
  answers: SavedAnswers,
  recordAttempts: boolean
): Promise<PaperRow> {
  const ids = parseIdList(paper.question_ids);
  let score = 0;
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
    statements.push(
      env.DB.prepare(
        "INSERT INTO attempts (id, user_id, paper_id, question_id, selected, correct, mode, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(crypto.randomUUID(), user.id, paper.id, id, selected, correct ? 1 : 0, paper.kind, now)
    );
  }
  const updated = await env.DB.prepare(
    `UPDATE papers SET answers_json = ?, submitted_at = ?, score = ?, total = ?, time_used_sec = ?
     WHERE id = ? AND user_id = ? AND submitted_at IS NULL`
  )
    .bind(JSON.stringify(answers), now, score, ids.length, timeUsed, paper.id, user.id)
    .run();
  if (!updated.meta.changes) throw new HttpError(400, "This paper was already submitted.");
  if (recordAttempts && statements.length) await env.DB.batch(statements);
  return ownPaper(env, user.id, paper.id);
}

export async function previewPractice(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const filters = parseFilters(body);
  const attempts = latestAttempts(await loadAttempts(env, user.id));
  let pool = matchingQuestions(QUESTIONS, filters, attempts);
  const chapter = Number(body.chapter);
  if (Number.isInteger(chapter) && chapter > 0) pool = pool.filter((item) => item.chapter === chapter);
  return json({ matchCount: pool.length, sessionSize: Math.min(filters.size, pool.length) });
}

export async function startPractice(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const filters = parseFilters(body);
  const kind = str(body.kind) === "learn" ? "learn" : "practice";
  const attempts = latestAttempts(await loadAttempts(env, user.id));
  let pool = matchingQuestions(QUESTIONS, filters, attempts);
  const chapter = Number(body.chapter);
  if (Number.isInteger(chapter) && chapter > 0) pool = pool.filter((item) => item.chapter === chapter);
  if (!pool.length) throw new HttpError(400, "No items match those filters. Clear one and try again.");
  const chosen = takeSession(pool, filters.size, crypto.randomUUID());
  const paper = await insertPaper(env, user.id, kind, chosen.map((item) => item.id), { filters, chapter }, null);
  return json({ paper: present(paper, "answered") });
}

export async function answerPractice(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const paper = await ownPaper(env, user.id, str(body.paperId));
  if (paper.kind !== "practice" && paper.kind !== "learn") throw new HttpError(400, "Open a practice session first.");
  if (paper.submitted_at) throw new HttpError(400, "This session is already finished.");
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
  const size = Math.min(MOCK_SIZE, QUESTIONS.length);
  const chosen = balancedPaper(QUESTIONS, crypto.randomUUID(), size);
  const paper = await insertPaper(env, user.id, "mock", chosen.map((item) => item.id), {}, size * MOCK_SECONDS_PER_ITEM);
  return json({ paper: present(paper, "open") });
}

export async function saveMock(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const paper = await ownPaper(env, user.id, str(body.paperId));
  if (paper.kind !== "mock" && paper.kind !== "weekly") throw new HttpError(400, "This session does not save drafts.");
  if (paper.submitted_at) throw new HttpError(400, "This paper was already submitted.");
  const left = remainingSec(paper);
  if (left === 0) {
    const closed = await scoreAndClose(env, user, paper, parseAnswers(paper.answers_json), true);
    return json({ paper: present(closed, "all"), expired: true });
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
  if (paper.kind !== "mock" && paper.kind !== "weekly") throw new HttpError(400, "This session is not an exam.");
  if (paper.submitted_at) return json({ paper: present(paper, "all") });
  const ids = new Set(parseIdList(paper.question_ids));
  const answers = parseAnswers(paper.answers_json);
  const incoming = body.answers;
  if (incoming && typeof incoming === "object" && !Array.isArray(incoming)) {
    for (const [key, selected] of Object.entries(incoming)) {
      if (ids.has(key) && typeof selected === "number" && selected >= 0 && selected <= 3) answers[key] = selected;
    }
  }
  const closed = await scoreAndClose(env, user, paper, answers, true);
  return json({ paper: present(closed, "all") });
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
      size: Math.min(WEEKLY_QUESTION_COUNT, QUESTIONS.length),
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
  const ids = weeklyQuestionIds(QUESTIONS, week);
  const paper = await insertPaper(env, user.id, "weekly", ids, { week }, null);
  return json({ paper: present(paper, "open") });
}

export async function getPaper(request: Request, env: Env, paperId: string): Promise<Response> {
  const user = await requireUser(request, env);
  const paper = await ownPaper(env, user.id, paperId);
  if (!paper.submitted_at && remainingSec(paper) === 0) {
    const closed = await scoreAndClose(env, user, paper, parseAnswers(paper.answers_json), true);
    return json({ paper: present(closed, "all"), expired: true });
  }
  const reveal = paper.submitted_at ? "all" : paper.kind === "practice" || paper.kind === "learn" ? "answered" : "open";
  return json({ paper: present(paper, reveal) });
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
      bank: QUESTIONS,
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
