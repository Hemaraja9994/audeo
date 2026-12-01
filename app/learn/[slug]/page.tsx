import type { Metadata } from "next";
import { StudyFrame } from "@/components/study/frame";
import { LearnSubject } from "@/components/study/learn-desk";
import { SUBJECTS, subjectFromSlug, subjectSlug } from "@/lib/subjects";

export function generateStaticParams() {
  return SUBJECTS.map((subject) => ({ slug: subjectSlug(subject.code) }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const subject = subjectFromSlug(params.slug);
  return { title: subject ? subject.title : "Learn" };
}

export default function LearnSubjectPage({ params }: { params: { slug: string } }) {
  return (
    <StudyFrame>
      <LearnSubject slug={params.slug} />
    </StudyFrame>
  );
}
