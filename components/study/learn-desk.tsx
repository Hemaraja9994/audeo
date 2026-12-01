"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ITEMS } from "@/lib/bank";
import { SEMESTERS, SUBJECTS, TOTAL_CHAPTERS, TOTAL_MCQS, subjectFromSlug, subjectSlug } from "@/lib/subjects";
import { chaptersFor, subjectStats } from "@/lib/study";
import { cn } from "@/lib/utils";
import { Runner } from "./runner";
import { useAccount } from "./use-account";

export function LearnIndex() {
  const { progress } = useAccount();
  const stats = subjectStats(progress);
  return (
    <div>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Learn by syllabus</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
        {SUBJECTS.length} subjects and {TOTAL_CHAPTERS} chapters in the RCI B.ASLP audiology curriculum.
        The book has {TOTAL_MCQS.toLocaleString("en-IN")} items. {ITEMS.length} reviewed sample items are ready to practise here.
      </p>
      <div className="mt-8 space-y-8">
        {SEMESTERS.map((semester, index) => {
          const list = stats.filter((subject) => subject.semester === semester);
          const red = index % 2 === 0;
          return (
            <section key={semester} aria-labelledby={`learn-sem-${semester}`}>
              <h2 id={`learn-sem-${semester}`} className={cn("border-l-4 pl-3 text-lg font-semibold", red ? "border-right" : "border-left")}>
                Semester {semester}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {list.map((subject) => (
                  <li key={subject.code}>
                    <Link href={`/learn/${subjectSlug(subject.code)}`} className="block rounded-2xl border bg-card p-4 hover:border-left">
                      <p className={cn("text-xs font-semibold uppercase tracking-wide", red ? "text-right-ink" : "text-left-ink")}>
                        Part {subject.part} · {subject.code}
                      </p>
                      <p className="mt-1 font-semibold">{subject.title}</p>
                      <p className="mt-2 text-sm text-mute">
                        {subject.mcqs} MCQs in the book · {subject.sample} sample {subject.sample === 1 ? "item" : "items"} ready
                        {subject.done ? ` · ${subject.done} attempted` : ""}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function LearnSubject({ slug }: { slug: string }) {
  const subject = subjectFromSlug(slug);
  const { progress } = useAccount();
  const [chapter, setChapter] = useState<number | null>(null);
  if (!subject) {
    return (
      <div>
        <h1 className="font-serif text-3xl font-semibold">Subject not found</h1>
        <Button asChild className="mt-4" variant="outline"><Link href="/learn">All subjects</Link></Button>
      </div>
    );
  }
  const chapters = chaptersFor(subject.code);
  const active = chapters.find((entry) => entry.n === chapter);
  if (active) {
    return (
      <Runner
        title={`${subject.code} · ${active.title}`}
        items={active.items}
        mode="learn"
        onExit={() => setChapter(null)}
        exitLabel="Back to chapters"
      />
    );
  }
  return (
    <div>
      <Link href="/learn" className="text-sm font-semibold text-left-ink underline-offset-4 hover:underline">All subjects</Link>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-mute">Part {subject.part} · {subject.code} · Semester {subject.semester}</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">{subject.title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
        The book has {subject.mcqs} items in {subject.chapters} chapters. Sample items are open below.
        Chapters without a sample are listed in the book and are not on this site yet.
      </p>
      <ul className="mt-6 space-y-3">
        {chapters.map((entry) => {
          const done = entry.items.filter((item) => progress.latest[item.id]).length;
          return (
            <li key={entry.n} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-mute">Chapter {entry.n}</p>
                <p className="mt-1 font-semibold">{entry.title}</p>
                <p className="mt-1 text-sm text-mute">{done}/{entry.items.length} sample items attempted</p>
              </div>
              <Button onClick={() => setChapter(entry.n)}>{done ? "Continue" : "Start"}</Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
