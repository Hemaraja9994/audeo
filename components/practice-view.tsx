"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { MarkedHeading } from "@/components/marked-heading";
import { ScoreRing } from "@/components/usage-graphics";
import { Explanation, QuestionCard } from "@/components/question-card";
import { ProtectedPaper } from "@/components/protected-paper";
import { ReportItemButton } from "@/components/report-item-button";
import { ApiError, api } from "@/lib/client";
import { SUBJECTS } from "@/lib/subjects";
import { CLINICAL_TOPICS, isTopicId } from "@/lib/topics";
import type { Bloom, Difficulty, PaperView, PracticeFilters, SessionSize } from "@/lib/types";
import { BLOOMS, DIFFICULTIES, SESSION_SIZES } from "@/lib/types";
import { cn } from "@/lib/utils";

const EMPTY: PracticeFilters = {
  subjects: [],
  difficulties: [],
  blooms: [],
  topics: [],
  caseBasedOnly: false,
  unseenOnly: false,
  mistakesOnly: false,
  size: 10,
};

export function PracticeView() {
  const router = useRouter();
  const [filters, setFilters] = useState<PracticeFilters>(EMPTY);
  const [matchCount, setMatchCount] = useState<number | null>(null);
  const [paper, setPaper] = useState<PaperView | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [minutes, setMinutes] = useState(0);
  const [left, setLeft] = useState<number | null>(null);

  // /practice?mistakes=1 opens straight on "revise my mistakes".
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const topic = params.get("topic");
    setFilters((current) => ({
      ...current,
      mistakesOnly: params.get("mistakes") === "1" ? true : current.mistakesOnly,
      unseenOnly: params.get("mistakes") === "1" ? false : current.unseenOnly,
      topics: topic && isTopicId(topic) ? [topic] : current.topics,
    }));
  }, []);

  // Timed practice: count down; when time is up the session is finished and scored.
  useEffect(() => {
    if (!paper || done || paper.remainingSec === null) {
      setLeft(null);
      return;
    }
    setLeft(paper.remainingSec);
    const t = window.setInterval(() => setLeft((v) => (v === null ? null : Math.max(0, v - 1))), 1000);
    return () => window.clearInterval(t);
  }, [paper?.id, done]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (left !== 0 || !paper || done) return;
    void api<{ paper: PaperView }>("/api/practice/finish", { method: "POST", body: JSON.stringify({ paperId: paper.id }) })
      .then((data) => {
        setPaper(data.paper);
        setDone(true);
      })
      .catch(() => undefined);
  }, [left, paper, done]);

  useEffect(() => {
    if (paper) return;
    const handle = window.setTimeout(() => {
      api<{ matchCount: number }>("/api/practice/preview", { method: "POST", body: JSON.stringify(filters) })
        .then((data) => setMatchCount(data.matchCount))
        .catch(() => setMatchCount(null));
    }, 200);
    return () => window.clearTimeout(handle);
  }, [filters, paper]);

  function toggleSubject(code: string) {
    setFilters((current) => ({
      ...current,
      subjects: current.subjects.includes(code) ? [] : [code],
    }));
  }

  function toggleList<T extends string>(key: "difficulties" | "blooms", value: T) {
    setFilters((current) => {
      const list = current[key] as T[];
      const next = list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
      return { ...current, [key]: next };
    });
  }

  async function start() {
    setError(null);
    setPending(true);
    try {
      const data = await api<{ paper: PaperView }>("/api/practice/start", {
        method: "POST",
        body: JSON.stringify({ ...filters, kind: "practice", minutes }),
      });
      setPaper(data.paper);
      setIndex(0);
      setPicked(null);
      setDone(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Practice could not be started.");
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
      const data = await api<{ paper: PaperView; expired?: boolean }>("/api/practice/answer", {
        method: "POST",
        body: JSON.stringify({ paperId: paper.id, questionId: question.id, selected: picked }),
      });
      setPaper(data.paper);
      if (data.expired) setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The answer could not be saved.");
    } finally {
      setPending(false);
    }
  }

  if (done && paper) {
    return (
      <div className="container max-w-3xl py-10 pb-28">
        <div className="flex flex-col items-center gap-4 rounded-3xl border bg-card p-6 text-center shadow-sm sm:flex-row sm:text-start">
          <ScoreRing percent={paper.total ? Math.round(((paper.score ?? paper.correctSoFar) / paper.total) * 100) : null} label="Score" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-text">Session complete</p>
            <p className="mt-1 text-5xl font-extrabold tracking-tight">{paper.score ?? paper.correctSoFar} / {paper.total}</p>
            <p className="mt-2 text-sm text-mute">Incorrect items are on your <a href="/mistakes" className="font-semibold text-left-ink underline">mistakes list</a>. Revise them there, or tick “Past mistakes” to drill them again.</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="min-h-11 rounded-xl bg-ink px-4 font-semibold text-background" onClick={() => { setPaper(null); setDone(false); }}>
            Practise again
          </button>
          <button type="button" className="min-h-11 rounded-xl border px-4 font-semibold" onClick={() => router.push("/dashboard")}>
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  if (paper) {
    const question = paper.questions[index];
    const review = question ? paper.review.find((item) => item.questionId === question.id) : undefined;
    const revealed = typeof review?.answer === "number";
    const last = index === paper.questions.length - 1;
    return (
      <div className="container max-w-3xl py-8 pb-28">
        <div className="flex items-center justify-between gap-3 text-sm">
          <button type="button" className="font-semibold text-left-ink" onClick={() => setPaper(null)}>← End session</button>
          <span className="font-mono text-mute">
            {index + 1} / {paper.questions.length} · {paper.correctSoFar} correct
            {left !== null && (
              <span className={cn("ml-2 rounded-lg px-2 py-0.5", left < 60 ? "bg-gold text-gold-ink" : "bg-muted text-ink")} aria-live="polite">
                {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
              </span>
            )}
          </span>
        </div>
        <div className="mt-3 flex gap-1">
          {paper.questions.map((item, itemIndex) => {
            const itemReview = paper.review.find((entry) => entry.questionId === item.id);
            const color = itemReview?.correct === true ? "bg-ok-solid" : itemReview?.correct === false ? "bg-bad-solid" : itemIndex === index ? "bg-ink" : "bg-muted";
            return <span key={item.id} className={cn("h-1.5 flex-1 rounded-full", color)} />;
          })}
        </div>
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
        {error && <p role="alert" className="mt-3 text-sm">{error}</p>}
        <div className="mt-4 flex justify-end">
          {!revealed ? (
            <button type="button" disabled={picked === null || pending} className="min-h-12 rounded-xl bg-brand px-5 font-semibold text-brand-ink disabled:opacity-50" onClick={() => void check()}>
              Check answer
            </button>
          ) : (
            <button
              type="button"
              className="min-h-11 rounded-xl bg-ink px-5 font-semibold text-background"
              onClick={() => {
                if (last) {
                  setPending(true);
                  void api<{ paper: PaperView }>("/api/practice/finish", { method: "POST", body: JSON.stringify({ paperId: paper.id }) })
                    .then((data) => {
                      setPaper(data.paper);
                      setDone(true);
                    })
                    .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "The session could not be saved."))
                    .finally(() => setPending(false));
                  return;
                }
                setIndex((value) => value + 1);
                setPicked(null);
              }}
            >
              {last ? "Finish session" : "Next item"}
            </button>
          )}
        </div>
      </div>
    );
  }

  const sessionCount = matchCount === null ? "…" : Math.min(filters.size, matchCount);
  return (
    <div className="container max-w-3xl py-8 pb-28">
      <MarkedHeading as="h1" eyebrow="Practice" title="What do you want to drill?" />
      <div className="mt-6 space-y-5 rounded-2xl border bg-card p-5">
        <FilterRow label="Clinical topic">
          <div role="group" aria-label="Clinical topic" className="flex w-full flex-col gap-2 sm:flex-row">
            {CLINICAL_TOPICS.map((topic) => {
              const selected = (filters.topics ?? []).includes(topic.id);
              return (
                <button
                  key={topic.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilters((current) => {
                    const list = current.topics ?? [];
                    const topics = list.includes(topic.id) ? list.filter((id) => id !== topic.id) : [...list, topic.id];
                    return { ...current, topics };
                  })}
                  className={cn(
                    "min-h-11 w-full rounded-2xl border px-4 py-2.5 text-left sm:flex-1",
                    selected ? "border-ink bg-ink text-background" : "border-border bg-background text-ink"
                  )}
                >
                  <span className="block text-sm font-semibold">{topic.label}</span>
                  <span className={cn("mt-0.5 block text-xs", selected ? "text-background/80" : "text-mute")}>
                    {topic.total.toLocaleString("en-IN")} questions
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 w-full text-xs text-mute">Leave unselected to include every topic. Combines with subject.</p>
        </FilterRow>
        <FilterRow label="Subject">
          <Chip on={filters.subjects.length === 0} onClick={() => setFilters((current) => ({ ...current, subjects: [] }))}>All subjects</Chip>
          {SUBJECTS.map((subject) => (
            <Chip key={subject.code} on={filters.subjects.includes(subject.code)} onClick={() => toggleSubject(subject.code)}>
              {subject.code}
            </Chip>
          ))}
        </FilterRow>
        <FilterRow label="Difficulty">
          {DIFFICULTIES.map((item) => (
            <Chip key={item} on={filters.difficulties.includes(item)} onClick={() => toggleList<Difficulty>("difficulties", item)}>{item}</Chip>
          ))}
        </FilterRow>
        <FilterRow label="Bloom level">
          {BLOOMS.map((item) => (
            <Chip key={item} on={filters.blooms.includes(item)} onClick={() => toggleList<Bloom>("blooms", item)}>{item}</Chip>
          ))}
        </FilterRow>
        <FilterRow label="Include">
          <Chip on={filters.caseBasedOnly} onClick={() => setFilters((current) => ({ ...current, caseBasedOnly: !current.caseBasedOnly }))}>Case-based only</Chip>
          <Chip on={filters.unseenOnly} onClick={() => setFilters((current) => ({ ...current, unseenOnly: !current.unseenOnly, mistakesOnly: false }))}>Unseen items</Chip>
          <Chip on={filters.mistakesOnly} onClick={() => setFilters((current) => ({ ...current, mistakesOnly: !current.mistakesOnly, unseenOnly: false }))}>Past mistakes</Chip>
        </FilterRow>
        <FilterRow label="Timer">
          {[0, 10, 20, 30, 60].map((m) => (
            <Chip key={m} on={minutes === m} onClick={() => setMinutes(m)}>{m === 0 ? "Untimed" : `${m} min`}</Chip>
          ))}
        </FilterRow>
        <FilterRow label="Session size">
          {SESSION_SIZES.map((size) => (
            <Chip key={size} on={filters.size === size} onClick={() => setFilters((current) => ({ ...current, size: size as SessionSize }))}>{size}</Chip>
          ))}
        </FilterRow>
      </div>
      {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-header px-5 py-4 text-header-ink">
        <p>
          <span className="font-serif text-3xl">{matchCount ?? "…"}</span>
          <span className="mt-1 block text-sm text-header-mute">matching items · session of {sessionCount}</span>
        </p>
        <button type="button" disabled={pending || matchCount === 0} className="min-h-12 rounded-xl bg-gold px-5 font-semibold text-gold-ink disabled:opacity-50" onClick={() => void start()}>
          Start practice
        </button>
      </div>
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold text-mute">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn("min-h-11 rounded-full border px-3 text-sm", on ? "border-ink bg-ink text-background" : "border-border text-ink")}
    >
      {children}
    </button>
  );
}
