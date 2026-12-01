"use client";

import { useState } from "react";
import { Explanation, QuestionCard } from "@/components/question-card";
import { SAMPLE_QUESTIONS } from "@/lib/samples";
import { chapterTitle, subjectByCode } from "@/lib/subjects";
import type { PublicQuestion } from "@/lib/types";
import { cn } from "@/lib/utils";

function toPublic(index: number): PublicQuestion {
  const item = SAMPLE_QUESTIONS[index]!;
  return {
    id: item.id,
    code: item.code,
    subject: subjectByCode(item.code)?.title ?? item.code,
    chapter: item.chapter,
    chapterTitle: chapterTitle(item.code, item.chapter),
    stem: item.stem,
    options: item.options,
    difficulty: item.difficulty,
    bloom: item.bloom,
    caseBased: item.caseBased,
  };
}

export function TryItem() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const item = SAMPLE_QUESTIONS[index]!;
  const question = toPublic(index);

  return (
    <section id="try" aria-labelledby="try-title" className="py-16 sm:py-24">
      <div className="container grid items-start gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="max-w-md">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-right-ink">Try an item</p>
          <h2 id="try-title" className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Every answer comes with a reason and a source.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-mute">
            Pick an option. You will see why it is the best answer, the difficulty, the Bloom level, and the reference it is built on.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {SAMPLE_QUESTIONS.map((sample, sampleIndex) => {
              const on = sampleIndex === index;
              const label = sample.caseBased ? "Case-based · Difficult" : `${sample.difficulty} · ${sample.bloom}`;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setIndex(sampleIndex);
                    setPicked(null);
                  }}
                  className={cn(
                    "min-h-11 rounded-full border px-3 py-2 text-sm",
                    on ? "border-ink bg-ink text-background" : "border-border bg-transparent text-ink"
                  )}
                  aria-pressed={on}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <QuestionCard
            question={question}
            selected={picked}
            revealed={picked !== null}
            correctIndex={item.answer}
            onSelect={setPicked}
          />
          {picked !== null && <Explanation correct={picked === item.answer} why={item.why} source={item.ref} />}
        </div>
      </div>
    </section>
  );
}
