/**
 * Clinical topics derived from the subject, chapter and question stem.
 * The question bank is not edited.
 *
 * Vestibular & balance
 * - Every item in Advanced Vestibular Assessment (B4.2, chapter 4).
 * - Other items whose stem is about balance organs, vestibular tests or
 *   vestibular disorders.
 * - Cochlear "scala vestibuli", vestibular schwannoma items that ask about
 *   hearing rather than balance, and enlarged vestibular aqueduct are left out.
 *
 * Tinnitus & hyperacusis
 * - Every item in Tinnitus and Hyperacusis Management (B5.4, chapter 4).
 * - Other items whose stem names tinnitus or hyperacusis.
 */

export const CLINICAL_TOPICS = [
  {
    id: "vestibular",
    label: "Vestibular & balance",
    total: 75,
    blurb: "Balance and vestibular items from across the syllabus — assessment, disorders and rehabilitation — not only one subject.",
  },
  {
    id: "tinnitus",
    label: "Tinnitus & hyperacusis",
    total: 44,
    blurb: "Tinnitus and hyperacusis items, including the aural-rehabilitation chapter and related questions in other subjects.",
  },
] as const;

export type TopicId = (typeof CLINICAL_TOPICS)[number]["id"];

export type Taggable = { code: string; chapter: number; stem: string };

const BALANCE =
  /\b(vertigo|nystagmus|bppv|dix[-–]hallpike|caloric|vhit|video head impulse|epley|semont|meniere|ménière|utricle|saccule|semicircular|benign paroxysmal|vestibulotoxic|head-impulse|hints\b|acute vestibular|vestibular rehabilitation|vestibular assessment|vestibular system|vestibular nuclei|vestibular afferents|vestibular division|vestibular nerve|vemp|vestibule)\b/i;

const VESTIBULAR_WORD = /\bvestibular\b/i;
const SCHWANNOMA = /vestibular schwannoma|acoustic neuroma/i;
const COCHLEAR_VESTIBULI = /scala vestibuli|\bvestibuli\b/i;
const AQUEDUCT = /enlarged vestibular aqueduct/i;
const TINNITUS = /\b(tinnitus|hyperacusis)\b/i;

export function isTopicId(value: string): value is TopicId {
  return CLINICAL_TOPICS.some((topic) => topic.id === value);
}

export function isTinnitus(item: Taggable): boolean {
  if (item.code === "B5.4" && item.chapter === 4) return true;
  return TINNITUS.test(item.stem);
}

export function isVestibular(item: Taggable): boolean {
  if (item.code === "B4.2" && item.chapter === 4) return true;
  const stem = item.stem;
  if (AQUEDUCT.test(stem)) return false;
  if (/no vestibular symptoms/i.test(stem)) return false;
  if (COCHLEAR_VESTIBULI.test(stem) && !BALANCE.test(stem)) return false;
  if (SCHWANNOMA.test(stem) && !BALANCE.test(stem)) return false;
  if (BALANCE.test(stem)) return true;
  return VESTIBULAR_WORD.test(stem) && !SCHWANNOMA.test(stem);
}

export function clinicalTopicsFor(item: Taggable): TopicId[] {
  const ids: TopicId[] = [];
  if (isVestibular(item)) ids.push("vestibular");
  if (isTinnitus(item)) ids.push("tinnitus");
  return ids;
}
