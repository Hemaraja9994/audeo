"use client";

import { useEffect, useRef, useState } from "react";
import { confetti, recordAnswer } from "@/lib/game";
import { cn } from "@/lib/utils";
import type { PublicQuestion } from "@/lib/types";

const LETTERS = ["A", "B", "C", "D"] as const;

type OptionState = "idle" | "picked" | "correct" | "wrong" | "dim";

function optionClass(state: OptionState): string {
  switch (state) {
    case "picked":
      return "border-2 border-gold bg-brand-tint text-ink";
    case "correct":
      return "border-2 border-ok bg-ok-tint text-ok-ink [--sh:#0F2016]";
    case "wrong":
      return "border-2 border-bad bg-bad-tint text-bad-ink [--sh:#200F0E]";
    case "dim":
      return "border-2 border-border bg-muted text-ink opacity-80";
    case "idle":
      return "border-2 border-border bg-muted text-ink hover:border-gold";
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
  // Game layer: when an item is revealed in this session, award XP / combo once.
  const wasRevealed = useRef(revealed);
  const [fx, setFx] = useState<{ ok: boolean; xp: number } | null>(null);
  useEffect(() => {
    if (revealed && !wasRevealed.current && selected !== null && typeof correctIndex === "number") {
      const ok = selected === correctIndex;
      const result = recordAnswer(ok);
      setFx({ ok, xp: result.gained });
      if (result.levelUp || result.newBadges.length || result.combo >= 3) confetti();
    }
    if (!revealed) setFx(null);
    wasRevealed.current = revealed;
  }, [revealed, selected, correctIndex]);
  useEffect(() => {
    wasRevealed.current = revealed;
    setFx(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id]);

  return (
    <article className={cn("relative rounded-[26px] border bg-card p-5 sm:p-7", fx && !fx.ok && "arcade-shake")}>
      {fx?.ok && fx.xp > 0 && (
        <div aria-hidden="true" className="arcade-rise pointer-events-none absolute right-7 top-12 text-[28px] font-extrabold text-gold-text">+{fx.xp} XP</div>
      )}
      <div className="flex flex-wrap gap-2 font-mono text-[11px]">
        <span className="rounded-md bg-muted px-2 py-1 text-ink">{question.code} · {question.subject}</span>
        <span className={cn("rounded-md px-2 py-1", question.difficulty === "Difficult" ? "bg-gold text-gold-ink" : "bg-brand-tint text-ink")}>
          {question.difficulty}
        </span>
        <span className="rounded-md bg-muted px-2 py-1 text-ink">{question.bloom}</span>
        {question.caseBased && <span className="rounded-md bg-ink px-2 py-1 text-background">Case-based</span>}
      </div>
      <p className="mt-2 text-xs text-mute">Chapter {question.chapter} · {question.chapterTitle}</p>
      <h2 className="mt-4 text-lg font-bold leading-snug text-ink sm:text-[22px]">{question.stem}</h2>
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
                "arcade-press-sm flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-start text-sm font-semibold leading-snug disabled:cursor-default sm:text-base",
                optionClass(state)
              )}
            >
              <span className={cn(
                "grid h-8 w-8 shrink-0 place-items-center rounded-[10px] font-mono text-xs font-bold",
                isCorrect ? "bg-ok-solid text-white" : isPicked ? "bg-gold text-gold-ink" : isWrong ? "bg-bad-solid text-white" : "bg-border text-ink"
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
    <div className={cn("arcade-up mt-4 rounded-2xl p-5", correct ? "bg-ok-tint" : "bg-bad-tint")} role="status">
      <p className={cn("text-lg font-extrabold", correct ? "text-ok-ink" : "text-bad-ink")}>
        {correct ? "Correct! Nice one." : "Not quite. Read the reason, then continue."}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink">{why}</p>
      <p className="mt-3 font-mono text-xs leading-relaxed text-mute">
        <span className="font-semibold tracking-wide">Source · </span>
        {source}
      </p>
    </div>
  );
}
