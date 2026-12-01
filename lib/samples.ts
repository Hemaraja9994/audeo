import type { Question } from "./types";

/**
 * Three items shown on the public landing page.
 * They are copied from the signed-in bank, so a demo answer is the real answer.
 * Do not add the rest of the bank to this file: the landing page ships this module to the browser.
 */
export const SAMPLE_QUESTIONS: Question[] = [
  {
    id: "AUD-B01-001",
    code: "B1.2",
    chapter: 1,
    difficulty: "Easy",
    bloom: "Remember",
    caseBased: false,
    stem: "The premier institute that pioneered formal training in audiology in India is located in:",
    options: [
      "Hyderabad, Telangana",
      "New Delhi, Delhi",
      "Mysuru, Karnataka",
      "Mumbai, Maharashtra",
    ],
    answer: 2,
    why: "The All India Institute of Speech and Hearing (AIISH), Mysuru, was the first institution to offer structured audiology training in India. The other cities developed speech and hearing programmes later.",
    ref: "Newman, C. & Sandridge, S. (2015). Diagnostic Audiology.",
  },
  {
    id: "AUD-B01-002",
    code: "B1.2",
    chapter: 1,
    difficulty: "Moderate",
    bloom: "Understand",
    caseBased: false,
    stem: "The modern profession of audiology emerged largely during the period of:",
    options: [
      "The mid twenty-first century",
      "The late eighteenth century",
      "The 1940s, after World War II",
      "The early nineteenth century",
    ],
    answer: 2,
    why: "Audiology grew rapidly in the 1940s with the need to rehabilitate service personnel with noise-induced hearing loss after the Second World War. It is a twentieth-century profession, not an eighteenth or nineteenth-century one.",
    ref: "Newman, C. & Sandridge, S. (2015). Diagnostic Audiology.",
  },
  {
    id: "AUD-B01-011",
    code: "B1.2",
    chapter: 1,
    difficulty: "Difficult",
    bloom: "Analyse",
    caseBased: true,
    stem: "A patient reports hearing loss in one ear that developed over a few hours. The audiologist should:",
    options: [
      "Advise only ear drops at home",
      "Begin hearing-aid trial immediately",
      "Reassure and review after six months",
      "Refer urgently for medical and ENT evaluation",
    ],
    answer: 3,
    why: "Sudden sensorineural hearing loss is a medical emergency requiring prompt evaluation and treatment. Delaying care or starting a hearing aid would miss the window for medical management.",
    ref: "Katz, J. (2014). Handbook of Clinical Audiology, 7th ed.",
  },
];
