/** Reference Book Series: a self-contained section served from public/reference-books. */
export const REFERENCE_BOOKS_URL = "/reference-books/";

export const REFERENCE_BOOKS_TOTAL = 2008;
export const REFERENCE_BOOKS_COUNT = 19;

export const REFERENCE_SUBJECTS = [
  { id: "vestibular", title: "Vestibular assessment and rehabilitation", mcqs: 506, tests: 20, mocks: 5, books: "Herdman & Clendaniel, McCaslin, Honaker, Brandt et al., Murofushi & Kaga, Highstein et al." },
  { id: "diagnostic", title: "Diagnostic audiology", mcqs: 134, tests: 5, mocks: 1, books: "Katz" },
  { id: "hearing", title: "Hearing science", mcqs: 347, tests: 14, mocks: 3, books: "Gelfand, Moore" },
  { id: "implants", title: "Implantable hearing devices", mcqs: 305, tests: 12, mocks: 3, books: "Cooper & Craddock, Møller, Van de Heyning & Kleine Punte, Kubo et al." },
  { id: "speech", title: "Speech perception", mcqs: 251, tests: 10, mocks: 2, books: "Pisoni & Remez, Greenberg et al." },
  { id: "medical", title: "Genetics, otitis media, tinnitus and auditory neuropathy", mcqs: 465, tests: 19, mocks: 4, books: "Cremers & Smith, Rosenfeld & Bluestone, Jastreboff & Hazell, Kaga & Starr" },
] as const;
