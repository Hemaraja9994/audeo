/**
 * ─────────────────────────────────────────────────────────────
 *  Audeo content file — edit this file to change what the site shows.
 *  No other file needs to change for content edits.
 *
 *  • SUBJECTS   — the 14 RCI B.ASLP audiology subjects (cards in "Subjects")
 *  • SEMESTERS  — the six semester headings, in order
 *  • STATS      — the four numbers in the stats strip
 *  • FEATURES   — the "Four ways to prepare" cards
 *  • QUALITY    — the bullet list under "Every item is built to a blueprint"
 *  • TEAM       — editorial team, in display order (also used in the footer)
 *
 *  Counts match Praxis_AUD_Master.xlsx (2,000 items, 71 chapters).
 * ─────────────────────────────────────────────────────────────
 */

export type Semester = "I" | "II" | "III" | "IV" | "V" | "VI";

export type Subject = {
  part: number;
  code: string;      // RCI course code
  title: string;
  mcqs: number;
  chapters: number;
  semester: Semester;
};

export const SEMESTERS: Semester[] = ["I", "II", "III", "IV", "V", "VI"];

export const SUBJECTS: Subject[] = [
  { part: 1,  code: "B1.2", title: "Introduction to Audiology",            mcqs: 147, chapters: 6, semester: "I" },
  { part: 2,  code: "B1.4", title: "Anatomy and Physiology of Hearing",    mcqs: 98,  chapters: 5, semester: "I" },
  { part: 3,  code: "B2.2", title: "Diagnostic Audiology — Basic",         mcqs: 147, chapters: 5, semester: "II" },
  { part: 4,  code: "B2.4", title: "Otolaryngology",                       mcqs: 147, chapters: 5, semester: "II" },
  { part: 5,  code: "B3.2", title: "Amplification Devices",                mcqs: 147, chapters: 5, semester: "III" },
  { part: 6,  code: "B3.3", title: "Electronics and Acoustics",            mcqs: 146, chapters: 5, semester: "III" },
  { part: 7,  code: "B3.4", title: "Psychology for Speech and Hearing",    mcqs: 146, chapters: 5, semester: "III" },
  { part: 8,  code: "B4.2", title: "Diagnostic Audiology — Advanced",      mcqs: 146, chapters: 5, semester: "IV" },
  { part: 9,  code: "B4.3", title: "Neurology",                            mcqs: 146, chapters: 5, semester: "IV" },
  { part: 10, code: "B4.4", title: "Research Methods and Statistics",      mcqs: 146, chapters: 5, semester: "IV" },
  { part: 11, code: "B5.3", title: "Paediatric Audiology",                 mcqs: 146, chapters: 5, semester: "V" },
  { part: 12, code: "B5.4", title: "Aural Rehabilitation",                 mcqs: 146, chapters: 5, semester: "V" },
  { part: 13, code: "B6.3", title: "Implantable Hearing Devices",          mcqs: 146, chapters: 5, semester: "VI" },
  { part: 14, code: "B6.4", title: "Audiology in Practice",                mcqs: 146, chapters: 5, semester: "VI" },
];

export const TOTAL_MCQS = SUBJECTS.reduce((n, s) => n + s.mcqs, 0);         // 2000
export const TOTAL_CHAPTERS = SUBJECTS.reduce((n, s) => n + s.chapters, 0); // 71

export const STATS = [
  { value: TOTAL_MCQS.toLocaleString("en-IN"), label: "syllabus-mapped MCQs" },
  { value: String(SUBJECTS.length), label: "subjects" },
  { value: String(TOTAL_CHAPTERS), label: "chapters" },
  { value: "4", label: "ways to prepare" },
];

export const FEATURES = [
  {
    icon: "syllabus",
    title: "Learn by syllabus",
    body: "Browse by subject and chapter, in the order of the RCI B.ASLP curriculum. Each item shows the answer, the reason, and the source.",
    href: "/learn",
    cta: "Open the syllabus",
  },
  {
    icon: "custom",
    title: "Build your own practice",
    body: "Filter by semester, subject, difficulty, Bloom level, case-based items, unseen items or past mistakes.",
    href: "/practice",
    cta: "Build a set",
  },
  {
    icon: "mock",
    title: "Mock Praxis exams",
    body: "A timed paper with a question palette, flags, and a subject-wise score when you submit. The clock submits the paper if time runs out.",
    href: "/mock",
    cta: "Try a paper",
  },
  {
    icon: "weekly",
    title: "Weekly tests",
    body: "A fresh set each Monday, drawn from the items on this site, so revision has a rhythm between classes.",
    href: "/weekly",
    cta: "See this week",
  },
] as const;

export const QUALITY = [
  "Four options, exactly one best answer, plausible distractors.",
  "Difficulty mix of approximately 36 / 45 / 19 (Easy / Moderate / Difficult) across the bank.",
  "Bloom level tagged (Remember / Understand / Apply / Analyse).",
  "≥25% case-based items in clinical subjects.",
  "Indian clinical context (ISL not ASL, Indian-standardised tests, Indian languages and multilingualism, RCI terminology).",
  "Every item cites a primary textbook, guideline or peer-reviewed source, with edition and year.",
  "Flag-an-item option for readers to report concerns.",
];

/** Display order matters — used for the team grid and the footer contributors line. */
export const TEAM = [
  "Ms. Spoorthi",
  "Dr. Apoorva",
  "Mr. Sumanth A V",
  "Mr. Jasper P",
  "Mr. Hemaraja Nayaka S",
  "Ms. Jeevitha",
  "Ms. Rashmi G V",
  "Mr. Abhilash",
];

/** Public address of the site. */
export const SITE_URL = "https://audeo.praxis-series.workers.dev";

/** URL slug for a subject code such as B1.2 → b1-2. Dots are awkward in static paths. */
export function subjectSlug(code: string) {
  return code.toLowerCase().replace(/\./g, "-");
}

export function subjectFromSlug(slug: string) {
  return SUBJECTS.find((s) => subjectSlug(s.code) === slug);
}

export const STAGES = [
  "BASLP 1st year",
  "BASLP 2nd year",
  "BASLP 3rd year",
  "BASLP internship",
  "Graduate preparing for a job or MSc",
  "MSc / PG student",
  "Faculty / clinician",
  "Other",
] as const;

export const BOOK_TITLE =
  "Praxis in Audiology: An MCQ Question Bank for BASLP Entrance and Job-Entry Examinations";
