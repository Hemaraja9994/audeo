"use client";

import Link from "next/link";
import { useState } from "react";
import { ITEMS, type Item } from "@/lib/bank";
import { subjectOf } from "@/lib/study";
import { subjectSlug } from "@/lib/subjects";
import { cn } from "@/lib/utils";

const SAMPLES = [ITEMS[16], ITEMS[4], ITEMS[5]].filter((item): item is Item => Boolean(item));
const LETTERS = ["A", "B", "C", "D"] as const;

export function TryItem() {
  const [which, setWhich] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const item = SAMPLES[which] ?? ITEMS[0];
  const subject = subjectOf(item.code);
  const shown = pick !== null;
  const href = subject ? `/learn/${subjectSlug(subject.code)}` : "/learn";

  return (
    <section id="try" aria-labelledby="try-title" className="py-16 sm:py-24">
      <div className="container grid items-start gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-right-ink">Try an item</p>
          <h2 id="try-title" className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Every answer comes with a reason and a source.</h2>
          <p className="mt-3 text-base leading-relaxed text-mute">
            Pick an option. You will see whether it is the best answer, why, the difficulty, the Bloom level, and the reference it is built on.
          </p>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Sample items">
            {SAMPLES.map((sample, index) => (
              <button
                key={sample.id}
                type="button"
                aria-pressed={which === index}
                onClick={() => { setWhich(index); setPick(null); }}
                className={cn(
                  "rounded-full border px-3 py-2 text-sm font-semibold",
                  which === index ? "border-ink bg-ink text-background" : "border-border bg-card text-ink"
                )}
              >
                {sample.caseBased ? "Case-based" : sample.difficulty} · {sample.bloom}
              </button>
            ))}
          </div>
        </div>

        <article className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold">{item.code}{subject ? ` · ${subject.title}` : ""}</span>
            <span className="rounded-md bg-left-tint px-2 py-1 text-xs font-semibold text-left-ink">{item.difficulty}</span>
            <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold">{item.bloom}</span>
            {item.caseBased ? <span className="rounded-md bg-ink px-2 py-1 text-xs font-semibold text-background">Case-based</span> : null}
          </div>
          <h3 className="mt-4 text-lg font-semibold leading-relaxed">{item.stem}</h3>
          <div role="radiogroup" aria-label="Sample answer" className="mt-4 space-y-3">
            {item.options.map((text, index) => {
              const selected = pick === index;
              const correct = shown && index === item.answer;
              const wrong = shown && selected && index !== item.answer;
              return (
                <button
                  key={text}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setPick(index)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-xl border px-3 py-3 text-left text-sm leading-relaxed",
                    !shown && selected && "border-left bg-left-tint",
                    !shown && !selected && "border-border bg-background",
                    correct && "border-good bg-good-tint",
                    wrong && "border-right bg-right-tint"
                  )}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold" aria-hidden="true">{LETTERS[index]}</span>
                  <span>{text}</span>
                </button>
              );
            })}
          </div>
          {shown ? (
            <div role="status" className="mt-4 border-t pt-4">
              <p className={cn("font-semibold", pick === item.answer ? "text-good-ink" : "text-right-ink")}>
                {pick === item.answer ? `Correct — ${LETTERS[item.answer]}.` : `Not quite. The best answer is ${LETTERS[item.answer]}.`}
              </p>
              <p className="mt-2 text-sm leading-relaxed">{item.why}</p>
              <p className="mt-2 text-xs leading-relaxed text-mute">Source · {item.ref}</p>
              <Link href={href} className="mt-4 inline-block text-sm font-semibold text-left-ink underline-offset-4 hover:underline">
                Practise this subject
              </Link>
            </div>
          ) : null}
        </article>
      </div>
    </section>
  );
}
