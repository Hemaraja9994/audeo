import raw from "../data/questions.json";
import type { Bloom, Difficulty, Question } from "../lib/types";

/**
 * Server-only question bank. The Worker bundles this module.
 * Do not import it from a client component or from anything the landing page ships.
 * The browser receives items without the answer key.
 */

type RawQuestion = {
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

function parse(item: RawQuestion, index: number): Question {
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
export const QUESTIONS: readonly Question[] = rows.map(parse);

const byId = new Map(QUESTIONS.map((question) => [question.id, question]));

export function questionById(id: string): Question | undefined {
  return byId.get(id);
}
