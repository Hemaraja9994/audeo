import { REFERENCE_BOOKS_TOTAL, REFERENCE_BOOKS_URL, REFERENCE_SUBJECTS } from "@/lib/reference-books";

/**
 * Announces the Reference Book Series on the landing page.
 * Plain <a> links, not next/link: the section is static files outside the Next router.
 */
export function ReferenceBooks() {
  return (
    <section id="reference-books" aria-labelledby="reference-books-title" className="border-y bg-muted">
      <div className="container py-14">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-text">New for test takers</p>
        <h2 id="reference-books-title" className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Reference Book Series</h2>
        <p className="mt-2 max-w-2xl text-mute">
          {REFERENCE_BOOKS_TOTAL.toLocaleString("en-IN")} difficult and very difficult MCQs, arranged by reference book. Choose a subject, select a book,
          practise by chapter, sit a timed test and check the answer key.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REFERENCE_SUBJECTS.map((s) => (
            <li key={s.id} className="flex">
              <a
                href={`${REFERENCE_BOOKS_URL}#/subject/${s.id}`}
                className="flex w-full flex-col rounded-2xl border border-t-4 border-t-gold bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-gold hover:shadow-md"
              >
                <span className="font-display text-lg font-semibold leading-snug">{s.title}</span>
                <span className="mt-1.5 text-sm font-medium">
                  {s.mcqs} MCQs, {s.tests} tests and {s.mocks} mock {s.mocks === 1 ? "paper" : "papers"}
                </span>
                <span className="mt-1.5 text-sm text-mute">{s.books}</span>
              </a>
            </li>
          ))}
        </ul>
        <a href={REFERENCE_BOOKS_URL} className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-brand px-5 font-semibold text-brand-ink hover:bg-brand-dark">
          Open the Reference Book Series
        </a>
      </div>
    </section>
  );
}
