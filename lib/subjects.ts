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
    body: "Browse by subject → unit → chapter, in the order of the RCI B.ASLP curriculum.",
    href: "/learn",
  },
  {
    icon: "custom",
    title: "Build your own practice",
    body: "Filter by subject, difficulty, Bloom level, case-based only, unseen items or past mistakes.",
    href: "/practice",
  },
  {
    icon: "mock",
    title: "Mock Praxis exams",
    body: "Timed papers with a question palette, flags, and explanations only after you submit.",
    href: "/mock",
  },
  {
    icon: "weekly",
    title: "Weekly tests",
    body: "A fresh set each Monday, open all week, with your score saved to your account.",
    href: "/weekly",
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

/**
 * Chapter titles for the open practice set, in syllabus order.
 * The length of each list is the chapter count for that subject.
 */
export const CHAPTERS: Record<string, readonly string[]> = {
  "B1.2": [
    "Scope of audiology",
    "Sound, dB HL and the audiogram",
    "Causes and prevention of hearing loss",
    "Screening and early identification",
    "The cross-check principle",
    "Ethics and professional duties",
  ],
  "B1.4": [
    "Outer ear",
    "Middle ear and the acoustic reflex",
    "Cochlea and hair cells",
    "Auditory nerve",
    "Travelling wave and tonotopy",
  ],
  "B2.2": [
    "Pure-tone audiometry",
    "Speech audiometry",
    "Immittance audiometry",
    "Tuning-fork tests",
    "Masking",
  ],
  "B2.4": [
    "Otitis media with effusion",
    "Otosclerosis",
    "Ménière disease",
    "Facial nerve and the stapedial reflex",
    "Cholesteatoma",
  ],
  "B3.2": [
    "Hearing-aid parts",
    "Compression",
    "Prescription and fitting",
    "Verification and the RECD",
    "Remote microphones",
  ],
  "B3.3": [
    "Decibels and adding sound",
    "Transducers",
    "Inverse-square law",
    "Sampling and Nyquist",
    "Calibration of the booth",
  ],
  "B3.4": [
    "Conditioning and visual reinforcement",
    "Listening effort",
    "Counselling and honest expectations",
    "Helping someone keep using a hearing aid",
    "Hearing loss and social life",
  ],
  "B4.2": [
    "Auditory brainstem response",
    "Otoacoustic emissions",
    "Auditory neuropathy spectrum disorder",
    "Bedside vestibular tests",
    "The masking dilemma",
  ],
  "B4.3": [
    "Central pathways stay tonotopic",
    "Central auditory processing disorder",
    "Vestibular schwannoma",
    "Cortical lesions and pure tones",
    "CT and MRI",
  ],
  "B4.4": [
    "Which study design answers which question",
    "Reliability and validity",
    "Mean and median",
    "p values and type I error",
    "Consent and research ethics",
  ],
  "B5.3": [
    "The ear at birth",
    "Newborn hearing screening",
    "Behavioural tests by age",
    "Tympanometry in infants",
    "Congenital cytomegalovirus",
  ],
  "B5.4": [
    "Clear speech and communication strategies",
    "Auditory training",
    "Indian Sign Language",
    "Working with the family",
    "Classroom listening",
  ],
  "B6.3": [
    "Who a cochlear implant is for",
    "How a cochlear implant stimulates hearing",
    "Meningitis risk and vaccination",
    "What improves spoken-language outcomes",
    "Bone-conduction implants and ABI",
  ],
  "B6.4": [
    "Noise exposure and the 4 kHz notch",
    "Tinnitus",
    "RCI registration",
    "National programme for deafness",
    "Daily checks and calibration",
  ],
};

export function subjectByCode(code: string): Subject | undefined {
  return SUBJECTS.find((s) => s.code === code);
}

export function chapterTitle(code: string, chapter: number): string {
  return CHAPTERS[code]?.[chapter - 1] ?? `Chapter ${chapter}`;
}

export const BOOK_TITLE =
  "Praxis in Audiology: An MCQ Question Bank for BASLP Entrance and Job-Entry Examinations";
