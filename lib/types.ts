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
  /** Human name: "Mock exam", a scheduled test's title, "Weekly test 2026-W49" … */
  label?: string;
  /** Marks after negative marking, once submitted. */
  marks?: number | null;
  negative?: number;
  /** Scheduled tests: false until a coordinator releases results; score and key stay hidden. */
  released?: boolean;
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
  /** Clinical topics. Empty means every item. Combined with the other filters. */
  topics?: string[];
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
  role?: "student" | "coordinator" | "admin";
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

/* ── Performance report (GET /api/report) ── */

export type ReportScope =
  | { kind: "overall" }
  | { kind: "range"; from: string; to: string }
  | { kind: "test"; paperId: string };

export type ReportAttempt = {
  questionId: string;
  correct: boolean;
  selected: number;
  at: string;
  paperId: string | null;
};

export type ReportTest = {
  id: string;
  kind: "mock" | "weekly";
  label: string;
  startedAt: string;
  submittedAt: string;
  score: number;
  total: number;
  timeUsedSec: number | null;
  timeLimitSec: number | null;
};

export type ReportStat = { attempts: number; correct: number };

export type ReportResponse = {
  student: { name: string; email: string; joined: string };
  scope: ReportScope;
  /** First and last activity day inside the scope (YYYY-MM-DD, India time), or null when empty. */
  firstDay: string | null;
  lastDay: string | null;
  generatedAt: string;
  totals: ReportStat & { items: number; activeDays: number; streak: number };
  bySubject: (ReportStat & { code: string; title: string; semester: string })[];
  byBloom: (ReportStat & { bloom: Bloom })[];
  byDifficulty: (ReportStat & { difficulty: Difficulty })[];
  tests: ReportTest[];
  weakChapters: (ReportStat & { code: string; subject: string; chapter: number; title: string })[];
  stillWrong: {
    id: string;
    code: string;
    chapter: number;
    chapterTitle: string;
    stem: string;
    options: readonly [string, string, string, string];
    selected: number;
    answer: number;
    why: string;
    ref: string;
  }[];
  stillWrongTotal: number;
  /** Every submitted mock and weekly test, newest first, for the "one test" picker. */
  allTests: ReportTest[];
};

export type HistoryItem = {
  id: string;
  kind: string;
  label: string;
  startedAt: string;
  submittedAt: string | null;
  score: number | null;
  total: number;
  marks: number | null;
  timeUsedSec: number | null;
  released: boolean;
};

export type MistakeItem = {
  id: string;
  code: string;
  subject: string;
  chapter: number;
  chapterTitle: string;
  stem: string;
  options: readonly [string, string, string, string];
  selected: number;
  answer: number;
  why: string;
  ref: string;
  at: string;
};

export type StudentTest = {
  id: string;
  title: string;
  opensAt: string;
  closesAt: string;
  minutes: number;
  size: number;
  negative: number;
  needsCode: boolean;
  state: "upcoming" | "open" | "closed";
  paperId: string | null;
  submitted: boolean;
  released: boolean;
};

export type VerifyResponse = {
  valid: boolean;
  name?: string;
  label?: string;
  submittedAt?: string;
  score?: number;
  total?: number;
  marks?: number | null;
  timeUsedSec?: number | null;
};
