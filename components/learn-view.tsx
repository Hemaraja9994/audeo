"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MarkedHeading } from "@/components/marked-heading";
import { Explanation, QuestionCard } from "@/components/question-card";
import { ProtectedPaper } from "@/components/protected-paper";
import { ReportItemButton } from "@/components/report-item-button";
import { ApiError, api } from "@/lib/client";
import { CHAPTER_SESSION_SIZE } from "@/lib/study";
import { SEMESTERS, subjectByCode } from "@/lib/subjects";
import { CLINICAL_TOPICS } from "@/lib/topics";
import type { PaperView, ProgressResponse, PublicQuestion } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LearnView() {
  const params = useSearchParams();
  const router = useRouter();
  const code = params.get("subject");
  const subject = code ? subjectByCode(code) : undefined;
  const [progress, setProgress] = useState<ProgressResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paper, setPaper] = useState<PaperView | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<ProgressResponse>("/api/progress")
      .then((data) => {
        if (!cancelled) setProgress(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Subjects could not be loaded.");
      });
    return () => {
      cancelled = true;
    };
  }, [paper?.submitted]);

  async function startChapter(subjectCode: string, chapter: number) {
    setError(null);
    setPending(true);
    try {
      const data = await api<{ paper: PaperView }>("/api/practice/start", {
        method: "POST",
        body: JSON.stringify({ kind: "learn", subjects: [subjectCode], chapter, size: CHAPTER_SESSION_SIZE }),
      });
      setPaper(data.paper);
      setIndex(0);
      setPicked(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "That chapter could not be started.");
    } finally {
      setPending(false);
    }
  }

  async function check() {
    if (!paper || picked === null) return;
    const question = paper.questions[index];
    if (!question) return;
    setPending(true);
    try {
      const data = await api<{ paper: PaperView }>("/api/practice/answer", {
        method: "POST",
        body: JSON.stringify({ paperId: paper.id, questionId: question.id, selected: picked }),
      });
      setPaper(data.paper);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The answer could not be saved.");
    } finally {
      setPending(false);
    }
  }

  if (!progress && !error) return <p className="container py-10 text-sm text-mute">Loading subjects…</p>;

  if (paper) {
    const question: PublicQuestion | undefined = paper.questions[index];
    const review = question ? paper.review.find((item) => item.questionId === question.id) : undefined;
    const revealed = typeof review?.answer === "number";
    const last = index === paper.questions.length - 1;
    return (
      <div className="container max-w-3xl py-8 pb-28">
        <button type="button" className="text-sm font-semibold text-left-ink" onClick={() => setPaper(null)}>
          ← Chapters
        </button>
        <p className="mt-4 font-mono text-xs text-mute">
          {index + 1} / {paper.questions.length} · {paper.correctSoFar} correct
        </p>
        {question && (
          <div className="mt-4">
            <ProtectedPaper>
              <QuestionCard
                question={question}
                selected={revealed ? (review?.selected ?? null) : picked}
                revealed={revealed}
                correctIndex={review?.answer}
                onSelect={setPicked}
                disabled={pending}
              />
            </ProtectedPaper>
            {revealed && review?.why && review.correct !== undefined && (
              <>
                <Explanation correct={review.correct} why={review.why} source={review.ref ?? ""} />
                <ReportItemButton questionId={question.id} />
              </>
            )}
          </div>
        )}
        <div className="mt-4 flex flex-wrap justify-between gap-3">
          <span />
          {!revealed ? (
            <button type="button" className="min-h-12 rounded-xl bg-brand px-5 font-semibold text-brand-ink disabled:opacity-50" disabled={picked === null || pending} onClick={() => void check()}>
              Check answer
            </button>
          ) : (
            <button
              type="button"
              className="min-h-11 rounded-xl bg-ink px-5 font-semibold text-background"
              onClick={() => {
                if (last) {
                  void api("/api/practice/finish", { method: "POST", body: JSON.stringify({ paperId: paper.id }) });
                  setPaper(null);
                  return;
                }
                setIndex((value) => value + 1);
                setPicked(null);
              }}
            >
              {last ? "Back to chapters" : "Next item"}
            </button>
          )}
        </div>
        {error && <p role="alert" className="mt-4 text-sm text-bad-ink">{error}</p>}
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="container py-8 pb-28">
        <MarkedHeading
          as="h1"
          eyebrow="Learn"
          title="Subject → chapter"
          lede="Fourteen audiology subjects in RCI order. Open a chapter to practise every item loaded for it."
          tone="left"
        />
        {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {CLINICAL_TOPICS.map((topic) => (
            <Link
              key={topic.id}
              href={`/practice?topic=${topic.id}`}
              className="flex min-h-11 flex-col rounded-2xl border bg-card p-4 text-start hover:border-ink"
            >
              <span className="text-[11px] font-bold uppercase tracking-[.16em] text-gold-text">Clinical topic</span>
              <span className="mt-1 font-semibold">{topic.label}</span>
              <span className="mt-1 text-sm text-mute">{topic.total.toLocaleString("en-IN")} MCQs · Practise this topic</span>
            </Link>
          ))}
        </div>
        <div className="mt-8 space-y-8">
          {SEMESTERS.map((semester) => {
            const list = progress?.subjects.filter((item) => item.semester === semester) ?? [];
            if (!list.length) return null;
            return (
              <section key={semester}>
                <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-gold-text">
                  <span aria-hidden="true" className="h-4 w-1 rounded-full bg-gold" />
                  Semester {semester}
                </h2>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {list.map((item) => (
                    <li key={item.code}>
                      <button
                        type="button"
                        onClick={() => router.push(`/learn?subject=${encodeURIComponent(item.code)}`)}
                        className="flex h-full w-full flex-col rounded-2xl border bg-card p-4 text-start hover:border-ink"
                      >
                        <span className="font-mono text-xs text-mute">Part · {item.code}</span>
                        <span className="mt-2 font-semibold">{item.title}</span>
                        <span className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                          <span className="block h-full bg-ink" style={{ width: `${item.practiceItems ? (item.done / item.practiceItems) * 100 : 0}%` }} />
                        </span>
                        <span className="mt-2 text-sm text-mute">
                          {item.done} of {item.practiceItems} practice items
                          {item.practiceItems === item.bookMcqs ? "" : ` · book lists ${item.bookMcqs}`}
                        </span>
                      </button>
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

  const chapters = progress?.chapters.filter((chapter) => chapter.code === subject.code) ?? [];
  const done = progress?.subjects.find((item) => item.code === subject.code);
  return (
    <div className="container py-8 pb-28">
      <Link href="/learn" className="text-sm font-semibold text-left-ink">← All subjects</Link>
      <MarkedHeading
        as="h1"
        className="mt-4"
        eyebrow={`${subject.code} · Semester ${subject.semester}`}
        title={subject.title}
        lede={`${done?.done ?? 0} of ${done?.practiceItems ?? 0} MCQs answered across ${subject.chapters} chapters.`}
        tone="left"
      />
      {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
      <ul className="mt-6 divide-y border-y">
        {chapters.map((chapter) => {
          const full = chapter.items > 0 && chapter.done >= chapter.items;
          return (
            <li key={chapter.chapter} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="font-semibold">Chapter {chapter.chapter} · {chapter.title}</p>
                <p className="text-sm text-mute">
                  {chapter.items ? `${chapter.done} of ${chapter.items} done` : "No practice item loaded"}
                  {full ? " · completed" : ""}
                </p>
              </div>
              <button
                type="button"
                disabled={!chapter.items || pending}
                onClick={() => void startChapter(subject.code, chapter.chapter)}
                className={cn("min-h-12 rounded-xl px-4 text-sm font-semibold text-background", full ? "bg-ink" : "bg-brand text-brand-ink")}
              >
                {full ? "Revise" : chapter.done ? "Continue" : "Start"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
