import Link from "next/link";
import { SEMESTERS, SUBJECTS, TOTAL_CHAPTERS, TOTAL_MCQS } from "@/lib/subjects";

export function Subjects() {
  return (
    <section id="subjects" aria-labelledby="subjects-title" className="bg-background py-16 sm:py-20">
      <div className="container">
        <h2 id="subjects-title" className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Subjects by semester</h2>
        <p className="mt-2 max-w-2xl text-base text-mute">
          {SUBJECTS.length} audiology subjects, {TOTAL_CHAPTERS} chapters and {TOTAL_MCQS.toLocaleString("en-IN")} MCQs, mapped to the RCI B.ASLP curriculum.
        </p>
        <div className="mt-10 space-y-8">
          {SEMESTERS.map((semester) => {
            const list = SUBJECTS.filter((subject) => subject.semester === semester);
            if (!list.length) return null;
            return (
              <div key={semester}>
                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-right-ink">Semester {semester}</h3>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((subject) => (
                    <li key={subject.code}>
                      <Link href={`/learn?subject=${encodeURIComponent(subject.code)}`} className="block rounded-2xl border border-slate-200 bg-card p-4 transition duration-200 hover:-translate-y-0.5 hover:border-left hover:shadow-md dark:border-slate-700">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-mute">Part {subject.part} · {subject.code}</p>
                        <p className="mt-1.5 font-bold leading-snug text-ink">{subject.title}</p>
                        <p className="mt-2 text-sm text-mute">{subject.mcqs} MCQs · {subject.chapters} chapters</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
