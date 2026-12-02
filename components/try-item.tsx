"use client";

import { useState } from "react";
import { SAMPLE_QUESTIONS } from "@/lib/samples";
import { subjectByCode } from "@/lib/subjects";
import { confetti, recordAnswer } from "@/lib/game";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"] as const;

export function TryItem() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [anim, setAnim] = useState(0);
  const [gain, setGain] = useState<{ xp: number; combo: number } | null>(null);
  const item = SAMPLE_QUESTIONS[index]!;
  const revealed = picked !== null;
  const ok = revealed && picked === item.answer;

  function pick(i: number) {
    if (revealed) return;
    setPicked(i);
    setAnim((n) => n + 1);
    const result = recordAnswer(i === item.answer);
    setGain(result.gained ? { xp: result.gained, combo: result.combo } : null);
    if (result.levelUp || result.newBadges.length || result.combo >= 3) confetti();
  }

  function go(i: number) {
    setIndex(i);
    setPicked(null);
    setGain(null);
  }

  return (
    <section id="try" aria-labelledby="try-title" className="mx-auto max-w-[820px] px-4 pb-10 pt-20 sm:px-[clamp(16px,4vw,48px)]">
      <p className="text-center font-mono text-xs font-bold tracking-[.12em] text-gold-text">TRY AN ITEM</p>
      <h2 id="try-title" className="mb-7 mt-3 text-center text-[clamp(32px,4.5vw,52px)] font-extrabold leading-none tracking-[-.03em] [text-wrap:balance]">
        Every answer comes with a reason and a source.
      </h2>

      <article
        key={`${index}-${anim}`}
        className={cn("relative rounded-[26px] border bg-card p-[clamp(20px,3vw,32px)]", revealed && !ok && "arcade-shake")}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-muted px-2.5 py-1.5 font-mono text-xs font-bold" title={subjectByCode(item.code)?.title}>
            {item.code}
          </span>
          <span className="rounded-lg bg-ok-tint px-2.5 py-1.5 text-xs font-bold text-ok-ink">{item.difficulty}</span>
          <span className="rounded-lg bg-left-tint px-2.5 py-1.5 text-xs font-bold text-left-ink">{item.bloom}</span>
          {item.caseBased && <span className="rounded-lg bg-gold px-2.5 py-1.5 text-xs font-bold text-gold-ink">Case-based</span>}
          <span className="ml-auto flex gap-1.5" role="group" aria-label="Sample items">
            {SAMPLE_QUESTIONS.map((sample, i) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => go(i)}
                aria-pressed={i === index}
                aria-label={`Item ${i + 1}`}
                className={cn(
                  "h-[30px] w-[30px] rounded-[9px] font-mono text-xs font-bold",
                  i === index ? "bg-gold text-gold-ink" : "bg-muted text-mute"
                )}
              >
                {i + 1}
              </button>
            ))}
          </span>
        </div>

        <h3 className="mb-5 mt-5 text-[clamp(20px,2.4vw,26px)] font-bold leading-[1.3] [text-wrap:pretty]">{item.stem}</h3>

        <div className="grid gap-3" role="group" aria-label="Options">
          {item.options.map((text, i) => {
            const right = revealed && i === item.answer;
            const wrong = revealed && i === picked && i !== item.answer;
            return (
              <button
                key={text}
                type="button"
                onClick={() => pick(i)}
                aria-disabled={revealed}
                className={cn(
                  "arcade-press-sm flex w-full items-center gap-3.5 rounded-2xl border-2 px-[18px] py-4 text-start text-[17px] font-semibold",
                  right
                    ? "border-ok bg-ok-tint text-ink [--sh:#0F2016]"
                    : wrong
                      ? "border-bad bg-bad-tint text-bad-ink [--sh:#200F0E]"
                      : "border-border bg-muted text-ink",
                  revealed && "cursor-default"
                )}
              >
                <span
                  className={cn(
                    "grid h-[34px] w-[34px] flex-none place-items-center rounded-[10px] font-mono text-sm font-bold",
                    right ? "bg-ok-solid text-white" : wrong ? "bg-bad-solid text-white" : "bg-border text-ink"
                  )}
                >
                  {LETTERS[i]}
                </span>
                <span className="min-w-0 flex-1">{text}</span>
              </button>
            );
          })}
        </div>

        {revealed && (
          <div role="status" className={cn("arcade-up mt-5 rounded-2xl px-5 py-[18px]", ok ? "bg-ok-tint" : "bg-bad-tint")}>
            <p className={cn("text-[19px] font-extrabold", ok ? "text-ok-ink" : "text-bad-ink")}>
              {ok ? "Correct! Nice one." : `Not quite. ${LETTERS[item.answer]} is the best answer.`}
              {ok && gain && gain.combo > 1 && <span className="ml-2 font-mono text-sm text-gold-text">Combo ×{Math.min(5, gain.combo)}</span>}
            </p>
            <p className="mt-2 text-[15px] leading-[1.55] text-ink">{item.why}</p>
            <p className="mt-2.5 font-mono text-xs text-mute">Source · {item.ref}</p>
            {index < SAMPLE_QUESTIONS.length - 1 && (
              <button type="button" onClick={() => go(index + 1)} className="arcade-press-sm mt-4 rounded-xl bg-gold px-4 py-2.5 font-extrabold text-gold-ink [--sh:#B88A00]">
                Next item →
              </button>
            )}
          </div>
        )}

        {ok && gain && (
          <div aria-hidden="true" className="arcade-rise pointer-events-none absolute right-7 top-[60px] text-[28px] font-extrabold text-gold-text">
            +{gain.xp} XP
          </div>
        )}
      </article>
    </section>
  );
}
