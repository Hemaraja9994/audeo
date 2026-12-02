import { CHAPTERS, SUBJECTS, chapterTitle, subjectByCode } from "./subjects";
import { dayKey, latestAttempts, questionMap, streakFromDays } from "./study";
import { BLOOMS, DIFFICULTIES } from "./types";
import type { Question, ReportAttempt, ReportResponse, ReportScope, ReportStat, ReportTest } from "./types";

/** Items still answered wrong are listed up to this many, weakest chapters first. */
export const STILL_WRONG_LIMIT = 40;
export const WEAK_CHAPTER_LIMIT = 6;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Reads ?from=&to= or ?test= from a URL. Anything else is the overall report. */
export function parseScope(params: URLSearchParams): ReportScope {
  const test = params.get("test");
  if (test) return { kind: "test", paperId: test.slice(0, 80) };
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  if (DAY.test(from) && DAY.test(to)) return from <= to ? { kind: "range", from, to } : { kind: "range", from: to, to: from };
  return { kind: "overall" };
}

function add(stat: ReportStat, correct: boolean) {
  stat.attempts += 1;
  if (correct) stat.correct += 1;
}

export function buildReport(input: {
  bank: readonly Question[];
  student: ReportResponse["student"];
  scope: ReportScope;
  attempts: readonly ReportAttempt[];
  tests: readonly ReportTest[];
  now: Date;
}): ReportResponse {
  const { scope } = input;
  const inScope = (a: ReportAttempt) => {
    if (scope.kind === "test") return a.paperId === scope.paperId;
    if (scope.kind === "range") {
      const d = dayKey(new Date(a.at));
      return d >= scope.from && d <= scope.to;
    }
    return true;
  };
  const testInScope = (t: ReportTest) => {
    if (scope.kind === "test") return t.id === scope.paperId;
    if (scope.kind === "range") {
      const d = dayKey(new Date(t.submittedAt));
      return d >= scope.from && d <= scope.to;
    }
    return true;
  };

  const rows = input.attempts.filter(inScope);
  const byId = questionMap(input.bank);
  const totals: ReportStat = { attempts: 0, correct: 0 };
  const subject = new Map<string, ReportStat>();
  const bloom = new Map<string, ReportStat>();
  const difficulty = new Map<string, ReportStat>();
  const chapter = new Map<string, ReportStat>();
  const days = new Set<string>();
  const get = (m: Map<string, ReportStat>, k: string) => {
    let s = m.get(k);
    if (!s) m.set(k, (s = { attempts: 0, correct: 0 }));
    return s;
  };

  for (const a of rows) {
    const q = byId.get(a.questionId);
    if (!q) continue;
    days.add(dayKey(new Date(a.at)));
    add(totals, a.correct);
    add(get(subject, q.code), a.correct);
    add(get(bloom, q.bloom), a.correct);
    add(get(difficulty, q.difficulty), a.correct);
    add(get(chapter, `${q.code}:${q.chapter}`), a.correct);
  }

  const sortedDays = [...days].sort();
  const allDays = new Set(input.attempts.map((a) => dayKey(new Date(a.at))));

  // Weakest chapters: lowest accuracy, with enough attempts to mean something.
  const minAttempts = scope.kind === "test" ? 1 : 2;
  const weakChapters = [...chapter.entries()]
    .filter(([, s]) => s.attempts >= minAttempts && s.correct < s.attempts)
    .map(([key, s]) => {
      const [code, ch] = key.split(":") as [string, string];
      const n = Number(ch);
      return { ...s, code, subject: subjectByCode(code)?.title ?? code, chapter: n, title: chapterTitle(code, n) };
    })
    .sort((a, b) => a.correct / a.attempts - b.correct / b.attempts || b.attempts - a.attempts)
    .slice(0, WEAK_CHAPTER_LIMIT);

  // Items whose latest attempt in scope is still wrong.
  const latest = latestAttempts(rows);
  const chapterRank = new Map(weakChapters.map((c, i) => [`${c.code}:${c.chapter}`, i]));
  const wrong = [...latest.values()]
    .filter((a) => !a.correct && byId.has(a.questionId))
    .map((a) => ({ a, q: byId.get(a.questionId)! }))
    .sort((x, y) => {
      const rx = chapterRank.get(`${x.q.code}:${x.q.chapter}`) ?? 99;
      const ry = chapterRank.get(`${y.q.code}:${y.q.chapter}`) ?? 99;
      return rx - ry || x.q.id.localeCompare(y.q.id);
    });

  return {
    student: input.student,
    scope,
    firstDay: sortedDays[0] ?? null,
    lastDay: sortedDays[sortedDays.length - 1] ?? null,
    generatedAt: input.now.toISOString(),
    totals: { ...totals, items: latest.size, activeDays: days.size, streak: streakFromDays([...allDays], dayKey(input.now)) },
    bySubject: SUBJECTS.map((s) => ({ code: s.code, title: s.title, semester: s.semester, ...(subject.get(s.code) ?? { attempts: 0, correct: 0 }) })),
    byBloom: BLOOMS.map((b) => ({ bloom: b, ...(bloom.get(b) ?? { attempts: 0, correct: 0 }) })),
    byDifficulty: DIFFICULTIES.map((d) => ({ difficulty: d, ...(difficulty.get(d) ?? { attempts: 0, correct: 0 }) })),
    tests: input.tests.filter(testInScope),
    weakChapters,
    stillWrong: wrong.slice(0, STILL_WRONG_LIMIT).map(({ a, q }) => ({
      id: q.id,
      code: q.code,
      chapter: q.chapter,
      chapterTitle: chapterTitle(q.code, q.chapter),
      stem: q.stem,
      options: q.options,
      selected: a.selected,
      answer: q.answer,
      why: q.why,
      ref: q.ref,
    })),
    stillWrongTotal: wrong.length,
    allTests: [...input.tests],
  };
}

/** Keeps CHAPTERS referenced so a chapter list change shows up in type checks. */
export const REPORT_CHAPTER_COUNT = Object.values(CHAPTERS).reduce((n, list) => n + list.length, 0);
