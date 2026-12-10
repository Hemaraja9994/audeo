import { CHAPTERS, SUBJECTS, TOTAL_MCQS, chapterTitle, subjectByCode } from "./subjects";
import { clinicalTopicsFor, type TopicId } from "./topics";
import type {
  AttemptLite,
  Bloom,
  ChapterProgress,
  PracticeFilters,
  ProgressResponse,
  PublicQuestion,
  Question,
  SubjectProgress,
} from "./types";

export function toPublic(q: Question): PublicQuestion {
  const subject = subjectByCode(q.code);
  return {
    id: q.id,
    code: q.code,
    subject: subject?.title ?? q.code,
    chapter: q.chapter,
    chapterTitle: chapterTitle(q.code, q.chapter),
    stem: q.stem,
    options: q.options,
    difficulty: q.difficulty,
    bloom: q.bloom,
    caseBased: q.caseBased,
  };
}

export function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const arr = [...items];
  let state = hashSeed(seed);
  const rand = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const swap = arr[i];
    arr[i] = arr[j]!;
    arr[j] = swap!;
  }
  return arr;
}

export function latestAttempts<T extends AttemptLite>(rows: readonly T[]): Map<string, T> {
  const ordered = [...rows].sort((a, b) => a.at.localeCompare(b.at));
  const map = new Map<string, T>();
  for (const row of ordered) map.set(row.questionId, row);
  return map;
}

export function matchingQuestions(
  bank: readonly Question[],
  filters: PracticeFilters,
  attempted: ReadonlyMap<string, AttemptLite>
): Question[] {
  return bank.filter((q) => {
    if (filters.subjects.length > 0 && !filters.subjects.includes(q.code)) return false;
    if (filters.difficulties.length > 0 && !filters.difficulties.includes(q.difficulty)) return false;
    if (filters.blooms.length > 0 && !filters.blooms.includes(q.bloom)) return false;
    if (filters.topics && filters.topics.length > 0) {
      const tags = clinicalTopicsFor(q);
      if (!filters.topics.some((topic) => tags.includes(topic as TopicId))) return false;
    }
    if (filters.caseBasedOnly && !q.caseBased) return false;
    const prev = attempted.get(q.id);
    if (filters.unseenOnly && prev) return false;
    if (filters.mistakesOnly && !(prev && !prev.correct)) return false;
    return true;
  });
}

export function takeSession(matches: readonly Question[], size: number, seed: string): Question[] {
  return seededShuffle(matches, seed).slice(0, Math.min(size, matches.length));
}

/** Round-robin across subjects so a paper is not all from one course. */
export function balancedPaper(bank: readonly Question[], seed: string, size: number): Question[] {
  const bySubject = new Map<string, Question[]>();
  for (const q of bank) {
    const list = bySubject.get(q.code) ?? [];
    list.push(q);
    bySubject.set(q.code, list);
  }
  for (const [code, list] of bySubject) {
    bySubject.set(code, seededShuffle(list, `${seed}:${code}`));
  }
  const codes = seededShuffle([...bySubject.keys()], `${seed}:order`);
  const picked: Question[] = [];
  let round = 0;
  while (picked.length < size && picked.length < bank.length) {
    let added = false;
    for (const code of codes) {
      const list = bySubject.get(code);
      const item = list?.[round];
      if (item) {
        picked.push(item);
        added = true;
        if (picked.length >= size) break;
      }
    }
    if (!added) break;
    round += 1;
  }
  return picked;
}

/**
 * Full-length paper: items from every subject in proportion to its share of the bank
 * (largest-remainder rounding), shuffled within each subject, then interleaved.
 */
export function proportionalPaper(bank: readonly Question[], seed: string, size: number): Question[] {
  const n = Math.min(size, bank.length);
  if (n <= 0) return [];
  const bySubject = new Map<string, Question[]>();
  for (const q of bank) bySubject.set(q.code, [...(bySubject.get(q.code) ?? []), q]);
  const shares = [...bySubject.entries()].map(([code, list]) => {
    const exact = (list.length / bank.length) * n;
    return { code, list: seededShuffle(list, `${seed}:${code}`), take: Math.floor(exact), rest: exact - Math.floor(exact) };
  });
  let left = n - shares.reduce((a, s) => a + s.take, 0);
  for (const s of [...shares].sort((a, b) => b.rest - a.rest || a.code.localeCompare(b.code))) {
    if (left <= 0) break;
    if (s.take < s.list.length) {
      s.take += 1;
      left -= 1;
    }
  }
  const picked = shares.flatMap((s) => s.list.slice(0, s.take));
  return seededShuffle(picked, `${seed}:mix`);
}

/** Marks with negative marking: +1 per right answer, minus `negative` per wrong one. Blanks score 0. */
export function marksFor(correct: number, wrong: number, negative: number): number {
  return Math.round((correct - wrong * negative) * 100) / 100;
}

export function kolkataParts(date: Date): { year: number; month: number; day: number } {
  const text = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  const [year, month, day] = text.split("-").map(Number);
  return { year: year!, month: month!, day: day! };
}

export function dayKey(date: Date): string {
  const { year, month, day } = kolkataParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function shiftDay(key: string, delta: number): string {
  const [year, month, day] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(year!, month! - 1, day! + delta));
  return dt.toISOString().slice(0, 10);
}

/** ISO week for the calendar date in Asia/Kolkata. */
export function weekKey(date: Date): string {
  const { year, month, day } = kolkataParts(date);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const weekday = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - weekday);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function streakFromDays(days: readonly string[], today: string): number {
  const set = new Set(days);
  let cursor = today;
  if (!set.has(cursor)) {
    cursor = shiftDay(cursor, -1);
    if (!set.has(cursor)) return 0;
  }
  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = shiftDay(cursor, -1);
  }
  return count;
}

export function questionMap(bank: readonly Question[]): Map<string, Question> {
  return new Map(bank.map((q) => [q.id, q]));
}

const WEEKLY_SIZE = 10;
export const MOCK_SIZE = 15;
/** A chapter session asks for this many items. The longest book chapter is shorter. */
export const CHAPTER_SESSION_SIZE = 50;
export const MOCK_SECONDS_PER_ITEM = 60;
const emptyBloom = (): Record<Bloom, { correct: number; total: number }> => ({
  Remember: { correct: 0, total: 0 },
  Understand: { correct: 0, total: 0 },
  Apply: { correct: 0, total: 0 },
  Analyse: { correct: 0, total: 0 },
});

export function buildProgress(input: {
  bank: readonly Question[];
  attempts: readonly AttemptLite[];
  today: string;
  week: string;
  weekly: { submitted: boolean; score: number | null; total: number | null };
  lastMock: ProgressResponse["lastMock"];
  flagged: readonly string[];
}): ProgressResponse {
  const latest = latestAttempts(input.attempts);
  const byId = questionMap(input.bank);
  let attempted = 0;
  let correct = 0;
  let mistakes = 0;
  const byBloom = emptyBloom();
  const days = new Set<string>();
  for (const row of input.attempts) days.add(dayKey(new Date(row.at)));

  const subjectDone = new Map<string, { done: number; correct: number }>();
  const chapterDone = new Map<string, { done: number; correct: number }>();

  for (const row of latest.values()) {
    const q = byId.get(row.questionId);
    if (!q) continue;
    attempted += 1;
    if (row.correct) correct += 1;
    else mistakes += 1;
    const bloom = byBloom[q.bloom];
    bloom.total += 1;
    if (row.correct) bloom.correct += 1;
    const sub = subjectDone.get(q.code) ?? { done: 0, correct: 0 };
    sub.done += 1;
    if (row.correct) sub.correct += 1;
    subjectDone.set(q.code, sub);
    const key = `${q.code}:${q.chapter}`;
    const ch = chapterDone.get(key) ?? { done: 0, correct: 0 };
    ch.done += 1;
    if (row.correct) ch.correct += 1;
    chapterDone.set(key, ch);
  }

  const counts = new Map<string, number>();
  const chapterCounts = new Map<string, number>();
  for (const q of input.bank) {
    counts.set(q.code, (counts.get(q.code) ?? 0) + 1);
    const key = `${q.code}:${q.chapter}`;
    chapterCounts.set(key, (chapterCounts.get(key) ?? 0) + 1);
  }

  const subjects: SubjectProgress[] = SUBJECTS.map((s) => {
    const stat = subjectDone.get(s.code) ?? { done: 0, correct: 0 };
    return {
      code: s.code,
      title: s.title,
      semester: s.semester,
      bookMcqs: s.mcqs,
      chapters: s.chapters,
      practiceItems: counts.get(s.code) ?? 0,
      done: stat.done,
      correct: stat.correct,
    };
  });

  const chapters: ChapterProgress[] = [];
  for (const s of SUBJECTS) {
    const titles = CHAPTERS[s.code] ?? [];
    titles.forEach((title, index) => {
      const chapter = index + 1;
      const key = `${s.code}:${chapter}`;
      const stat = chapterDone.get(key) ?? { done: 0, correct: 0 };
      chapters.push({
        code: s.code,
        chapter,
        title,
        items: chapterCounts.get(key) ?? 0,
        done: stat.done,
        correct: stat.correct,
      });
    });
  }

  const recent = [...input.attempts].sort((a, b) => b.at.localeCompare(a.at));
  let continueChapter: ProgressResponse["continue"] = null;
  for (const row of recent) {
    const q = byId.get(row.questionId);
    if (!q) continue;
    const key = `${q.code}:${q.chapter}`;
    const items = chapterCounts.get(key) ?? 0;
    const stat = chapterDone.get(key) ?? { done: 0, correct: 0 };
    if (items > 0 && stat.done < items) {
      const subject = subjectByCode(q.code);
      continueChapter = {
        code: q.code,
        title: subject?.title ?? q.code,
        chapter: q.chapter,
        chapterTitle: chapterTitle(q.code, q.chapter),
        done: stat.done,
        items,
        accuracy: stat.done ? Math.round((stat.correct / stat.done) * 100) : null,
      };
      break;
    }
  }
  if (!continueChapter) {
    const next = chapters.find((c) => c.items > 0 && c.done < c.items) ?? chapters.find((c) => c.items > 0);
    if (next) {
      const subject = subjectByCode(next.code);
      continueChapter = {
        code: next.code,
        title: subject?.title ?? next.code,
        chapter: next.chapter,
        chapterTitle: next.title,
        done: next.done,
        items: next.items,
        accuracy: next.done ? Math.round((next.correct / next.done) * 100) : null,
      };
    }
  }

  return {
    bankSize: input.bank.length,
    bookSize: TOTAL_MCQS,
    attempted,
    correct,
    accuracy: attempted ? Math.round((correct / attempted) * 100) : null,
    streak: streakFromDays([...days], input.today),
    mistakes,
    byBloom,
    subjects,
    chapters,
    continue: continueChapter,
    weekly: { week: input.week, size: WEEKLY_SIZE, ...input.weekly },
    lastMock: input.lastMock,
    flagged: [...input.flagged],
  };
}

export function weeklyQuestionIds(bank: readonly Question[], week: string): string[] {
  const size = Math.min(WEEKLY_SIZE, bank.length);
  return balancedPaper(bank, `weekly:${week}`, size).map((q) => q.id);
}

export const WEEKLY_QUESTION_COUNT = WEEKLY_SIZE;
