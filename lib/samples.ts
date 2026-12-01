import type { Question } from "./types";

/**
 * Three items shown on the public landing page.
 * The same objects are part of the signed-in bank, so a demo answer is the real answer.
 * Do not add the rest of the bank to this file: the landing page ships this module to the browser.
 */
export const SAMPLE_QUESTIONS: Question[] = [
  {
    id: "b42-c3",
    code: "B4.2",
    chapter: 3,
    difficulty: "Difficult",
    bloom: "Apply",
    caseBased: true,
    stem: "A 4-month-old referred from the NICU (history of hyperbilirubinaemia) has present TEOAEs bilaterally, no ABR waves at 90 dB nHL with a cochlear microphonic that inverts with stimulus polarity, and absent acoustic reflexes. The most likely diagnosis is:",
    options: [
      "Bilateral cochlear (sensory) hearing loss",
      "Auditory neuropathy spectrum disorder",
      "Bilateral middle-ear effusion",
      "Normal hearing with a poor test state",
    ],
    answer: 1,
    why: "Present otoacoustic emissions and a cochlear microphonic show that outer hair cells are working, while the absent ABR and reflexes point to poor neural synchrony. Hyperbilirubinaemia is a known risk. A cochlear loss would usually abolish the emissions. Effusion would also reduce or abolish them.",
    ref: "Starr A, Picton TW, Sininger Y, Hood LJ, Berlin CI. Auditory neuropathy. Brain. 1996;119:741–753.",
  },
  {
    id: "b22-c1",
    code: "B2.2",
    chapter: 1,
    difficulty: "Easy",
    bloom: "Understand",
    caseBased: false,
    stem: "A patient’s right ear shows air-conduction thresholds of 45 dB HL and bone-conduction thresholds of 10 dB HL from 500 to 4000 Hz. The type of hearing loss is:",
    options: ["Sensorineural", "Conductive", "Mixed", "Functional (non-organic)"],
    answer: 1,
    why: "Bone conduction is within normal limits and there is a 35 dB air–bone gap, so the loss is in the outer or middle ear. A mixed loss would also need bone-conduction thresholds outside normal limits.",
    ref: "Gelfand SA. Essentials of Audiology. 4th ed. New York: Thieme; 2016.",
  },
  {
    id: "b22-c3",
    code: "B2.2",
    chapter: 3,
    difficulty: "Moderate",
    bloom: "Remember",
    caseBased: false,
    stem: "Jerger’s Type As tympanogram is classically associated with:",
    options: ["Otitis media with effusion", "Ossicular discontinuity", "Otosclerosis", "Tympanic membrane perforation"],
    answer: 2,
    why: "Type As has normal peak pressure with reduced (shallow) admittance, the pattern of a stiffened system such as otosclerosis. Discontinuity gives Type Ad. Effusion and a perforation give a flat Type B.",
    ref: "Jerger J. Clinical experience with impedance audiometry. Arch Otolaryngol. 1970;92:311–324.",
  },
];
