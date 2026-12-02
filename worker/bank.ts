import raw from "../data/questions.json";
import type { Env } from "./env";
import type { Bloom, Difficulty, Question } from "../lib/types";

/**
 * Server-only question bank. The Worker bundles this module.
 * Do not import it from a client component or from anything the landing page ships.
 * The browser receives items without the answer key.
 */

export type RawQuestion = {
  id: string;
  code: string;
  chapter: number;
  stem: string;
  options: string[];
  answer: number;
  why: string;
  ref: string;
  difficulty: string;
  bloom: string;
  caseBased: boolean;
};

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

export function parse(item: RawQuestion, index: number): Question {
  if (!isDifficulty(item.difficulty)) throw new Error(`Item ${index + 1} has an unknown difficulty.`);
  if (!isBloom(item.bloom)) throw new Error(`Item ${index + 1} has an unknown Bloom level.`);
  if (item.answer !== 0 && item.answer !== 1 && item.answer !== 2 && item.answer !== 3) {
    throw new Error(`Item ${index + 1} has no valid answer.`);
  }
  if (!Array.isArray(item.options) || item.options.length !== 4 || item.options.some((option) => typeof option !== "string" || !option)) {
    throw new Error(`Item ${index + 1} does not have four options.`);
  }
  const answer = item.answer;
  return {
    id: item.id,
    code: item.code,
    chapter: item.chapter,
    stem: item.stem,
    options: [item.options[0], item.options[1], item.options[2], item.options[3]],
    answer,
    why: item.why,
    ref: item.ref,
    difficulty: item.difficulty,
    bloom: item.bloom,
    caseBased: item.caseBased,
  };
}

const rows = raw as RawQuestion[];
/** The bank as shipped in data/questions.json, before any coordinator edits. */
export const QUESTIONS: readonly Question[] = rows.map(parse);

/*
 * Coordinator edits live in D1 (question_overrides): a full replacement item, a new item, or "hidden".
 * The merged bank is cached in memory for a minute, and rebuilt at once after an edit on this instance.
 */
type Active = { list: readonly Question[]; byId: Map<string, Question>; hidden: Set<string>; at: number };
let active: Active = { list: QUESTIONS, byId: new Map(QUESTIONS.map((q) => [q.id, q])), hidden: new Set(), at: 0 };

export async function refreshBank(env: Env, force = false): Promise<void> {
  if (!force && Date.now() - active.at < 60_000) return;
  const rows = await env.DB.prepare("SELECT id, data, hidden FROM question_overrides").all<{ id: string; data: string | null; hidden: number }>();
  const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
  const hidden = new Set<string>();
  for (const row of rows.results ?? []) {
    if (row.data) {
      try {
        byId.set(row.id, parse({ ...(JSON.parse(row.data) as RawQuestion), id: row.id }, 0));
      } catch {
        /* a broken override is ignored; the original item stays */
      }
    }
    if (row.hidden) hidden.add(row.id);
  }
  active = { list: [...byId.values()].filter((q) => !hidden.has(q.id)), byId, hidden, at: Date.now() };
}

/** Items students can be served now (coordinator edits applied, hidden items left out). */
export function bank(): readonly Question[] {
  return active.list;
}

export function isHidden(id: string): boolean {
  return active.hidden.has(id);
}

/** Any item by id, including hidden ones, so old papers can still be reviewed. */
export function questionById(id: string): Question | undefined {
  return active.byId.get(id);
}

export function allQuestions(): Question[] {
  return [...active.byId.values()];
}
