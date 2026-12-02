"use client";

import { cn } from "@/lib/utils";
import type { PublicQuestion } from "@/lib/types";

const LETTERS = ["A", "B", "C", "D"] as const;

type OptionState = "idle" | "picked" | "correct" | "wrong" | "dim";

function optionClass(state: OptionState): string {
  switch (state) {
    case "picked":
      return "border-2 border-ink bg-brand-tint";
    case "correct":
      return "border-2 border-ok bg-ok-tint text-ok-ink";
    case "wrong":
      return "border-2 border-bad bg-bad-tint text-bad-ink";
    case "dim":
      return "border-border bg-card opacity-80";
    case "idle":
      return "border-mute/60 bg-card hover:border-ink";
    default: {
      const exhaustive: never = state;
      return exhaustive;
    }
  }
}

export function QuestionCard({
  question,
  selected,
  revealed,
  correctIndex,
  onSelect,
  disabled,
}: {
  question: PublicQuestion;
  selected: number | null;
  revealed: boolean;
  correctIndex?: number;
  onSelect: (index: number) => void;
  disabled?: boolean;
}) {
  return (
    <article className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
      <div className="flex flex-wrap gap-2 font-mono text-[11px]">
        <span className="rounded-md bg-muted px-2 py-1 text-ink">{question.code} · {question.subject}</span>
        <span className={cn("rounded-md px-2 py-1", question.difficulty === "Difficult" ? "bg-gold text-gold-ink" : "bg-brand-tint text-ink")}>
          {question.difficulty}
        </span>
        <span className="rounded-md bg-muted px-2 py-1 text-ink">{question.bloom}</span>
        {question.caseBased && <span className="rounded-md bg-ink px-2 py-1 text-background">Case-based</span>}
      </div>
      <p className="mt-2 text-xs text-mute">Chapter {question.chapter} · {question.chapterTitle}</p>
      <h2 className="mt-4 text-lg font-medium leading-relaxed text-ink sm:text-xl">{question.stem}</h2>
      <div className="mt-5 space-y-2.5" role="group" aria-label="Options">
        {question.options.map((text, index) => {
          const isCorrect = revealed && correctIndex === index;
          const isWrong = revealed && selected === index && correctIndex !== index;
          const isPicked = !revealed && selected === index;
          const state: OptionState = isCorrect ? "correct" : isWrong ? "wrong" : isPicked ? "picked" : revealed ? "dim" : "idle";
          return (
            <button
              key={`${question.id}-${index}`}
              type="button"
              disabled={disabled || revealed}
              onClick={() => onSelect(index)}
              aria-pressed={selected === index}
              className={cn(
                "flex min-h-12 w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm leading-snug transition-colors disabled:cursor-default sm:text-base",
                optionClass(state)
              )}
            >
              <span className={cn(
                "grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-xs",
                isCorrect ? "bg-ok-solid text-white" : isPicked ? "bg-brand text-brand-ink" : isWrong ? "bg-bad-solid text-white" : "bg-muted text-ink"
              )}>
                {LETTERS[index]}
              </span>
              <span className="flex-1">{text}</span>
              {isCorrect && <span className="text-sm font-semibold text-ok-ink">✓ Best answer</span>}
              {isWrong && <span className="text-sm font-semibold text-bad-ink">✕ Your answer</span>}
            </button>
          );
        })}
      </div>
    </article>
  );
}

export function Explanation({
  correct,
  why,
  source,
}: {
  correct: boolean;
  why: string;
  source: string;
}) {
  return (
    <div className="mt-4 rounded-2xl border bg-card p-5" role="status">
      <p className={cn("font-semibold", correct ? "text-ok-ink" : "text-bad-ink")}>
        {correct ? "Correct." : "Not quite. Read the reason, then continue."}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink">{why}</p>
      <p className="mt-3 text-xs leading-relaxed text-mute">
        <span className="font-semibold tracking-wide">Source · </span>
        {source}
      </p>
    </div>
  );
}
