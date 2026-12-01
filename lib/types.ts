export type Difficulty = "Easy" | "Moderate" | "Difficult";
export type Bloom = "Remember" | "Understand" | "Apply" | "Analyse";

export const DIFFICULTIES: Difficulty[] = ["Easy", "Moderate", "Difficult"];
export const BLOOMS: Bloom[] = ["Remember", "Understand", "Apply", "Analyse"];
export const SESSION_SIZES = [10, 25, 50] as const;
export type SessionSize = (typeof SESSION_SIZES)[number];

export type Question = {
  id: string;
  code: string;
  chapter: number;
  stem: string;
  options: readonly [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: string;
  ref: string;
  difficulty: Difficulty;
  bloom: Bloom;
  caseBased: boolean;
};

export type PublicQuestion = {
  id: string;
  code: string;
  subject: string;
  chapter: number;
  chapterTitle: string;
  stem: string;
  options: readonly [string, string, string, string];
  difficulty: Difficulty;
  bloom: Bloom;
  caseBased: boolean;
};

export type ReviewItem = {
  questionId: string;
  selected: number | null;
  correct?: boolean;
  answer?: number;
  why?: string;
  ref?: string;
};

export type PaperView = {
  id: string;
  kind: string;
  submitted: boolean;
  timeLimitSec: number | null;
  remainingSec: number | null;
  score: number | null;
  total: number;
  timeUsedSec: number | null;
  correctSoFar: number;
  questions: PublicQuestion[];
  review: ReviewItem[];
};

export type AnswerResult = {
  questionId: string;
  selected: number;
  correct: boolean;
  answer: number;
  why: string;
  ref: string;
};

export type PracticeFilters = {
  subjects: string[];
  difficulties: Difficulty[];
  blooms: Bloom[];
  caseBasedOnly: boolean;
  unseenOnly: boolean;
  mistakesOnly: boolean;
  size: SessionSize;
};

export type AttemptLite = {
  questionId: string;
  correct: boolean;
  at: string;
};

export type PublicUser = {
  id: string;
  name: string;
  email: string;
};

export type BloomStat = { correct: number; total: number };

export type SubjectProgress = {
  code: string;
  title: string;
  semester: string;
  bookMcqs: number;
  chapters: number;
  practiceItems: number;
  done: number;
  correct: number;
};

export type ChapterProgress = {
  code: string;
  chapter: number;
  title: string;
  items: number;
  done: number;
  correct: number;
};

export type ProgressResponse = {
  bankSize: number;
  bookSize: number;
  attempted: number;
  correct: number;
  accuracy: number | null;
  streak: number;
  mistakes: number;
  byBloom: Record<Bloom, BloomStat>;
  subjects: SubjectProgress[];
  chapters: ChapterProgress[];
  continue: null | {
    code: string;
    title: string;
    chapter: number;
    chapterTitle: string;
    done: number;
    items: number;
    accuracy: number | null;
  };
  weekly: {
    week: string;
    size: number;
    submitted: boolean;
    score: number | null;
    total: number | null;
  };
  lastMock: null | { score: number; total: number; at: string };
  flagged: string[];
};
