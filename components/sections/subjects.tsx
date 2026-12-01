import Link from "next/link";
import { SEMESTERS, SUBJECTS, TOTAL_CHAPTERS, TOTAL_MCQS, subjectSlug } from "@/lib/subjects";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

export function Subjects() {
  return (
    <section id="subjects" aria-labelledby="subjects-title" className="bg-left-tint py-16 sm:py-24">
      <div className="container">
        <SectionHeading
          id="subjects-title"
          eyebrow="Subjects"
          title="Subjects by semester"
          lede={`${SUBJECTS.length} audiology subjects, ${TOTAL_CHAPTERS} chapters and ${TOTAL_MCQS.toLocaleString("en-IN")} MCQs, following the RCI B.ASLP curriculum.`}
        />
        <div className="mt-12 space-y-12">
          {SEMESTERS.map((sem, i) => {
            const list = SUBJECTS.filter((s) => s.semester === sem);
            if (!list.length) return null;
            const red = i % 2 === 0;
            const hid = `sem-${sem}`;
            return (
              <div key={sem} aria-labelledby={hid} role="group">
                <h3
                  id={hid}
                  className={cn(
                    "border-l-4 pl-3 text-lg font-semibold text-ink",
                    red ? "border-right" : "border-left"
                  )}
                >
                  Semester {sem}
                </h3>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((s) => (
                    <li key={s.code}>
                      <Link href={`/learn/${subjectSlug(s.code)}`} className="block h-full rounded-2xl border bg-card p-5 shadow-sm hover:border-left">
                        <p className="text-xs font-semibold uppercase tracking-wider text-mute">
                          Part {s.part} · <span className={red ? "text-right-ink" : "text-left-ink"}>{s.code}</span>
                        </p>
                        <p className="mt-2 text-base font-semibold leading-snug text-ink">{s.title}</p>
                        <p className="mt-3 text-sm text-mute">
                          <span className="font-semibold text-ink">{s.mcqs}</span> MCQs ·{" "}
                          <span className="font-semibold text-ink">{s.chapters}</span> chapters
                        </p>
                        <p className="mt-3 text-sm font-semibold text-left-ink">Open sample items</p>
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
