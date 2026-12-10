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
 *  • CONTRIBUTOR_GROUPS — Technical & Design, then Content & Editorial
 *                        (team grid and footer both show the group headings)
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
    body: "Filter by clinical topic, subject, difficulty, Bloom level, case-based only, unseen items or past mistakes.",
    href: "/practice",
  },
  {
    icon: "mock",
    title: "Mock Praxis exams",
    body: "Full-length timed papers drawn across all subjects in proportion, with a question palette, negative marking, a subject-wise analysis and a scorecard PDF.",
    href: "/mock",
  },
  {
    icon: "weekly",
    title: "Weekly tests",
    body: "Faculty schedule a common test for the batch. It opens at a set time; results and the answer key are released by faculty.",
    href: "/tests",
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

/** Order inside each group is the display order in the team grid and the footer. */
export const CONTRIBUTOR_GROUPS = [
  {
    title: "Technical & Design",
    names: ["Mr. Hemaraja Nayaka S", "Mr. Sumanth A V", "Ms. Jeevitha"],
  },
  {
    title: "Content & Editorial",
    names: [
      "Ms. Spoorthi",
      "Dr. Apoorva",
      "Mr. Jasper P",
      "Ms. Rashmi G V",
      "Mr. Abhilash",
      "Ms. Ashwini P R",
    ],
  },
] as const;

export const TEAM = CONTRIBUTOR_GROUPS.flatMap((group) => group.names);

/** Public address of the site. */
export const SITE_URL = "https://audeo.praxis-series.workers.dev";

/**
 * Book unit titles, in unit order.
 * The length of each list is the chapter count for that subject.
 * Titles are the unit names from Praxis_AUD_Master.xlsx.
 */
export const CHAPTERS: Record<string, readonly string[]> = {
  "B1.2": [
    "Historical Aspects of Audiology and Scope of Audiology",
    "Normal Aspects of Hearing",
    "Hearing Loss",
    "Case History and Tuning Fork Tests",
    "Pure Tone Audiometry",
    "Speech Audiometry",
  ],
  "B1.4": [
    "Introduction to general anatomy and embryology",
    "Anatomy and physiology of External ear",
    "Anatomy and physiology of middle ear",
    "Anatomy and physiology of labyrinth",
    "Auditory Nerve and Central auditory pathway",
  ],
  "B2.2": [
    "Clinical Masking & Calibration",
    "Introduction to Diagnostic Audiology",
    "Behavioural Tests to Diagnose Cochlear Pathology and Retro-cochlear Pathology",
    "Behavioural Tests to Diagnose Cochlear Pathology, Retro-Cochlear Pathology, Functional Hearing Loss",
    "Otoacoustic Emissions",
  ],
  "B2.4": [
    "Disorders of the External and Middle Ear",
    "Disorders of the Inner Ear and Vestibular System",
    "Disorders of the Nose, Oral Cavity and Pharynx",
    "Disorders of the Larynx",
    "Disorders of the Nose, Paranasal Sinuses and Neck",
  ],
  "B3.2": [
    "Historical Perspectives and Classification of Hearing Aids",
    "Hearing Aid Components and Electroacoustic Characteristics",
    "Hearing Aid Signal Processing",
    "Earmould Technology",
    "Verification, Validation and Management of the Hearing Aid User",
  ],
  "B3.3": [
    "Basic Electronics",
    "Acoustics — Sound, Reference Levels and the Decibel",
    "Transducers, Sound Measurement and Standards",
    "Instrumentation and Recording",
    "Digital Signal Processing and Advanced Acoustics",
  ],
  "B3.4": [
    "Introduction to Psychology",
    "Biological Bases of Behaviour and Sensation",
    "Learning, Memory and Cognition",
    "Developmental, Social and Personality Psychology",
    "Abnormal Psychology, Counselling and Applications",
  ],
  "B4.2": [
    "Advanced Immittance Audiometry",
    "Otoacoustic Emissions and Cochlear Physiology",
    "Auditory Evoked Potentials",
    "Advanced Vestibular Assessment",
    "Central Auditory Processing Assessment",
  ],
  "B4.3": [
    "Introduction to the Nervous System and Auditory Neuroanatomy",
    "Neurological Examination and Clinical Neurology",
    "Cerebrovascular Disorders and Traumatic Brain Injury",
    "Developmental Neurology and Neurodevelopmental Disorders",
    "Degenerative, Demyelinating and Infectious Neurological Disorders",
  ],
  "B4.4": [
    "Introduction to Research",
    "Research Design",
    "Sampling and Data Collection",
    "Statistics",
    "Report Writing, Ethics and Publication",
  ],
  "B5.3": [
    "Development of Hearing and Auditory Skills",
    "Paediatric Audiological Assessment",
    "Hearing Loss in Children — Etiology, Types and Impact",
    "Paediatric Amplification and Intervention",
    "Habilitation and Family Support",
  ],
  "B5.4": [
    "Foundations of Aural Rehabilitation",
    "Communication Strategies and Auditory Training",
    "Lifespan and Specialised Aural Rehabilitation",
    "Tinnitus and Hyperacusis Management",
    "Vestibular Rehabilitation and Specialised AR",
  ],
  "B6.3": [
    "Principles of Implantable Devices",
    "BAHA and Bone Conduction Devices",
    "Middle-Ear and Brainstem Implants",
    "Mapping, Programming and Troubleshooting",
    "Outcomes, Quality of Life and Research",
  ],
  "B6.4": [
    "Professional Practice and Ethics",
    "Clinical Practice Setting and Service Delivery",
    "Hearing Health Advocacy and Policy",
    "Public Health Audiology and Programme Management",
    "Research, Innovation and Future Directions",
  ],
};

export function subjectByCode(code: string): Subject | undefined {
  return SUBJECTS.find((s) => s.code === code);
}

export function chapterTitle(code: string, chapter: number): string {
  return CHAPTERS[code]?.[chapter - 1] ?? `Chapter ${chapter}`;
}

export const BOOK_TITLE =
  "Praxis in Audiology: An MCQ Question Bank for Entrance and Recruitment Examinations";
