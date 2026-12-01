import type { Attempt, Progress } from "@/lib/account";
import { dayKey } from "@/lib/account";
import { ITEMS, type Bloom, type Difficulty, type Item } from "@/lib/bank";
import { SEMESTERS, SUBJECTS, type Semester } from "@/lib/subjects";

export type PracticeFilters = {
  semesters: Semester[];
  subjects: string[];
  difficulties: Difficulty[];
  blooms: Bloom[];
  caseOnly: boolean;
  unseenOnly: boolean;
  mistakesOnly: boolean;
  size: number;
};

export const SESSION_SIZES = [5, 10, 20] as const;

export function defaultFilters(): PracticeFilters {
  return {
    semesters: [],
    subjects: [],
    difficulties: [],
    blooms: [],
    caseOnly: false,
    unseenOnly: false,
    mistakesOnly: false,
    size: 10,
  };
}

export function subjectOf(code: string) {
  return SUBJECTS.find((s) => s.code === code);
}

export function chaptersFor(code: string) {
  const map = new Map<number, { title: string; items: Item[] }>();
  for (const item of ITEMS.filter((entry) => entry.code === code)) {
    const current = map.get(item.chapter) ?? { title: item.chapterTitle, items: [] };
    current.items.push(item);
    map.set(item.chapter, current);
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([n, value]) => ({ n, title: value.title, items: value.items }));
}

function mistakeIds(progress: Progress) {
  return new Set(Object.values(progress.latest).filter((a) => !a.correct).map((a) => a.itemId));
}

export function matchingItems(filters: PracticeFilters, progress: Progress) {
  const seen = new Set(Object.keys(progress.latest));
  const mistakes = mistakeIds(progress);
  return ITEMS.filter((item) => {
    const subject = subjectOf(item.code);
    if (!subject) return false;
    if (filters.semesters.length && !filters.semesters.includes(subject.semester)) return false;
    if (filters.subjects.length && !filters.subjects.includes(item.code)) return false;
    if (filters.difficulties.length && !filters.difficulties.includes(item.difficulty)) return false;
    if (filters.blooms.length && !filters.blooms.includes(item.bloom)) return false;
    if (filters.caseOnly && !item.caseBased) return false;
    if (filters.unseenOnly && seen.has(item.id)) return false;
    if (filters.mistakesOnly && !mistakes.has(item.id)) return false;
    return true;
  });
}

export function drawItems(pool: Item[], size: number) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = copy[i];
    copy[i] = copy[j];
    copy[j] = swap;
  }
  return copy.slice(0, Math.min(size, copy.length));
}

/** Spread a sample paper across subjects so one chapter does not fill the sitting. */
export function mockPaper(limit = 20) {
  const buckets = new Map<string, Item[]>();
  for (const item of ITEMS) {
    const list = buckets.get(item.code) ?? [];
    list.push(item);
    buckets.set(item.code, list);
  }
  const picked: Item[] = [];
  let added = true;
  while (picked.length < limit && added) {
    added = false;
    for (const subject of SUBJECTS) {
      const bucket = buckets.get(subject.code);
      const next = bucket?.shift();
      if (!next) continue;
      picked.push(next);
      added = true;
      if (picked.length >= limit) break;
    }
  }
  return drawItems(picked, picked.length);
}

export function isoWeekKey(date = new Date()) {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

function hashString(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function weeklyItems(date = new Date()) {
  const key = isoWeekKey(date);
  return [...ITEMS].sort((a, b) => hashString(key + a.id) - hashString(key + b.id)).slice(0, Math.min(10, ITEMS.length));
}

export function weekLabel(date = new Date()) {
  const key = isoWeekKey(date);
  const monday = startOfIsoWeek(date);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
  return { key, range: `${fmt.format(monday)} – ${fmt.format(sunday)}` };
}

function startOfIsoWeek(date: Date) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay() || 7;
  copy.setDate(copy.getDate() - day + 1);
  return copy;
}

export function attemptedCount(progress: Progress) {
  return Object.keys(progress.latest).length;
}

export function accuracyOf(progress: Progress) {
  const rows = Object.values(progress.latest);
  if (!rows.length) return null;
  const correct = rows.filter((row) => row.correct).length;
  return Math.round((correct / rows.length) * 100);
}

export function streakOf(progress: Progress, today = new Date()) {
  const days = new Set(progress.days);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function bloomStats(progress: Progress) {
  const blooms: Bloom[] = ["Remember", "Understand", "Apply", "Analyse"];
  return blooms.map((bloom) => {
    const rows = Object.values(progress.latest)
      .map((attempt) => ({ attempt, item: ITEMS.find((item) => item.id === attempt.itemId) }))
      .filter((row) => row.item?.bloom === bloom);
    const correct = rows.filter((row) => row.attempt.correct).length;
    return { bloom, correct, total: rows.length, pct: rows.length ? Math.round((correct / rows.length) * 100) : 0 };
  });
}

export function subjectStats(progress: Progress) {
  return SUBJECTS.map((subject) => {
    const items = ITEMS.filter((item) => item.code === subject.code);
    const done = items.filter((item) => progress.latest[item.id]);
    const correct = done.filter((item) => progress.latest[item.id].correct).length;
    return {
      ...subject,
      sample: items.length,
      done: done.length,
      correct,
      pct: done.length ? Math.round((correct / done.length) * 100) : null,
    };
  });
}

export function mistakeItems(progress: Progress) {
  const ids = mistakeIds(progress);
  return ITEMS.filter((item) => ids.has(item.id));
}

export function lastAttempt(progress: Progress): Attempt | null {
  const rows = Object.values(progress.latest);
  if (!rows.length) return null;
  return rows.reduce((latest, row) => (row.at > latest.at ? row : latest));
}

export function scoreAnswers(items: Item[], answers: Record<string, number>) {
  return items.map((item) => {
    const choice = answers[item.id];
    const answered = choice !== undefined;
    return { item, choice, answered, correct: answered && choice === item.answer };
  });
}

export function bySubjectScore(items: Item[], answers: Record<string, number>) {
  return SEMESTERS.flatMap((semester) =>
    SUBJECTS.filter((subject) => subject.semester === semester).map((subject) => {
      const rows = items.filter((item) => item.code === subject.code);
      const correct = rows.filter((item) => answers[item.id] === item.answer).length;
      const answered = rows.filter((item) => answers[item.id] !== undefined).length;
      return { ...subject, total: rows.length, answered, correct };
    })
  ).filter((row) => row.total > 0);
}

export function formatClock(totalSeconds: number) {
  const seconds = Math.max(0, totalSeconds);
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function weakestBloom(progress: Progress) {
  const rows = bloomStats(progress).filter((row) => row.total > 0);
  if (!rows.length) return null;
  return rows.reduce((weak, row) => (row.pct < weak.pct ? row : weak));
}
