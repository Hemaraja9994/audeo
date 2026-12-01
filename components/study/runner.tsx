"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Flag, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { currentAccount, pushSession, recordAttempts, saveConcern, type Attempt, type Mode } from "@/lib/account";
import type { Item } from "@/lib/bank";
import { bySubjectScore, formatClock, scoreAnswers, subjectOf } from "@/lib/study";
import { cn } from "@/lib/utils";
import { useAccount } from "./use-account";

const LETTERS = ["A", "B", "C", "D"] as const;

type RunnerProps = {
  title: string;
  items: Item[];
  mode: Mode;
  timed?: boolean;
  minutes?: number;
  onExit: () => void;
  exitLabel: string;
};

export function Runner({ title, items, mode, timed = false, minutes, onExit, exitLabel }: RunnerProps) {
  const { reload } = useAccount();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [examFlags, setExamFlags] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [left, setLeft] = useState((minutes ?? Math.max(items.length, 1)) * 60);
  const [warn, setWarn] = useState(false);
  const [concernNote, setConcernNote] = useState("");
  const [concernSaved, setConcernSaved] = useState(false);
  const stemRef = useRef<HTMLHeadingElement>(null);
  const answersRef = useRef(answers);
  const revealedRef = useRef(revealed);
  const savedRef = useRef(false);
  answersRef.current = answers;
  revealedRef.current = revealed;
  const feedbackId = useId();

  const finish = useCallback(() => {
    const who = currentAccount();
    if (savedRef.current || !who) return;
    savedRef.current = true;
    const current = mode === "mock"
      ? answersRef.current
      : Object.fromEntries(Object.entries(answersRef.current).filter(([id]) => revealedRef.current[id]));
    const rows = scoreAnswers(items, current);
    const attempts: Attempt[] = rows
      .filter((row) => row.answered && row.choice !== undefined)
      .map((row) => ({
        itemId: row.item.id,
        choice: row.choice as number,
        correct: row.correct,
        at: new Date().toISOString(),
        mode,
      }));
    if (mode === "mock") recordAttempts(who.id, attempts);
    const correct = rows.filter((row) => row.correct).length;
    pushSession(who.id, {
      id: crypto.randomUUID(),
      mode,
      title,
      at: new Date().toISOString(),
      correct,
      total: items.length,
      skipped: rows.filter((row) => !row.answered).length,
    });
    reload();
    setDone(true);
    setConfirming(false);
    window.scrollTo(0, 0);
  }, [items, mode, reload, title]);

  useEffect(() => {
    if (!timed || done) return;
    const end = Date.now() + (minutes ?? Math.max(items.length, 1)) * 60 * 1000;
    const id = window.setInterval(() => {
      const remain = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(remain);
      if (remain <= 60) setWarn(true);
      if (remain <= 0) finish();
    }, 250);
    return () => window.clearInterval(id);
  }, [timed, done, minutes, items.length, finish]);

  useEffect(() => {
    stemRef.current?.focus();
  }, [index, done]);

  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl">
        <h1 className="font-serif text-3xl font-semibold">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-mute">Nothing in this set matches yet. Change the filters, or answer a few items so past mistakes has something to draw from.</p>
        <Button className="mt-6" variant="outline" onClick={onExit}>{exitLabel}</Button>
      </div>
    );
  }

  if (done) {
    return (
      <Results
        title={title}
        items={items}
        answers={answers}
        timed={timed}
        secondsUsed={(minutes ?? items.length) * 60 - left}
        onExit={onExit}
        exitLabel={exitLabel}
        accountId={currentAccount()?.id ?? null}
        onSaved={reload}
      />
    );
  }

  const item = items[index];
  const subject = subjectOf(item.code);
  const selected = answers[item.id];
  const show = mode !== "mock" && revealed[item.id];
  const unanswered = items.filter((entry) => answers[entry.id] === undefined).length;

  function choose(option: number) {
    if (show) return;
    setAnswers((current) => ({ ...current, [item.id]: option }));
    setConcernSaved(false);
  }

  function check() {
    const who = currentAccount();
    if (selected === undefined || !who) return;
    setRevealed((current) => ({ ...current, [item.id]: true }));
    recordAttempts(who.id, [
      {
        itemId: item.id,
        choice: selected,
        correct: selected === item.answer,
        at: new Date().toISOString(),
        mode,
      },
    ]);
    reload();
  }

  function go(next: number) {
    setIndex(next);
    setConcernNote("");
    setConcernSaved(false);
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-mute">
            Item {index + 1} of {items.length}
            {subject ? ` · ${subject.code}` : ""}
          </p>
          {timed ? (
            <p
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-sm font-semibold",
                left <= 60 ? "bg-right-tint text-right-ink" : "bg-muted text-ink"
              )}
            >
              <Timer className="h-4 w-4" aria-hidden="true" />
              <span aria-label={`Time left ${formatClock(left)}`}>{formatClock(left)}</span>
            </p>
          ) : null}
        </div>
        {warn && timed ? (
          <p role="status" className="mt-2 text-sm font-semibold text-right-ink">Less than a minute left. The paper will submit itself.</p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          <Tag>{item.difficulty}</Tag>
          <Tag>{item.bloom}</Tag>
          {item.caseBased ? <Tag>Case-based</Tag> : null}
          {subject ? <Tag>{subject.title}</Tag> : null}
        </div>

        <h1 ref={stemRef} tabIndex={-1} className="mt-4 text-lg font-semibold leading-relaxed text-ink outline-none">
          {item.stem}
        </h1>

        <div role="radiogroup" aria-label="Answer options" className="mt-4 space-y-3">
          {item.options.map((text, option) => {
            const isSelected = selected === option;
            const isAnswer = option === item.answer;
            const state = show ? (isAnswer ? "correct" : isSelected ? "wrong" : "idle") : isSelected ? "selected" : "idle";
            return (
              <button
                key={text}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={show}
                onClick={() => choose(option)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border px-3 py-3 text-left text-sm leading-relaxed disabled:cursor-default",
                  state === "idle" && "border-border bg-card hover:border-left",
                  state === "selected" && "border-left bg-left-tint",
                  state === "correct" && "border-good bg-good-tint",
                  state === "wrong" && "border-right bg-right-tint"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold",
                    state === "correct" && "bg-good text-white",
                    state === "wrong" && "bg-right text-white",
                    state === "selected" && "bg-left text-white",
                    state === "idle" && "bg-muted text-ink"
                  )}
                  aria-hidden="true"
                >
                  {LETTERS[option]}
                </span>
                <span>
                  {show && isAnswer ? <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-good-ink">Correct answer</span> : null}
                  {show && isSelected && !isAnswer ? <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-right-ink">Your answer</span> : null}
                  {text}
                </span>
              </button>
            );
          })}
        </div>

        {show ? (
          <div id={feedbackId} role="status" className="mt-4 rounded-xl border bg-card p-4">
            <p className={cn("font-semibold", selected === item.answer ? "text-good-ink" : "text-right-ink")}>
              {selected === item.answer ? `Correct — ${LETTERS[item.answer]}.` : `Not quite. The best answer is ${LETTERS[item.answer]}.`}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">{item.why}</p>
            <p className="mt-2 text-xs leading-relaxed text-mute">Source · {item.ref}</p>
            <ConcernBox
              note={concernNote}
              saved={concernSaved}
              onNote={setConcernNote}
              onSave={() => {
                const who = currentAccount();
                if (!who) return;
                saveConcern(who.id, item.id, concernNote);
                reload();
                setConcernSaved(true);
              }}
            />
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3">
          {mode === "mock" ? (
            <>
              <Button variant="outline" onClick={() => go(Math.max(0, index - 1))} disabled={index === 0}>Previous</Button>
              <Button variant="outline" onClick={() => go(Math.min(items.length - 1, index + 1))} disabled={index === items.length - 1}>Next</Button>
              <Button variant="ghost" onClick={() => setExamFlags((current) => ({ ...current, [item.id]: !current[item.id] }))}>
                <Flag aria-hidden="true" />
                {examFlags[item.id] ? "Flagged for review" : "Flag for review"}
              </Button>
              <Button onClick={() => (unanswered ? setConfirming(true) : finish())}>Submit paper</Button>
            </>
          ) : show ? (
            index === items.length - 1 ? (
              <Button onClick={finish}>Finish session</Button>
            ) : (
              <Button onClick={() => go(index + 1)}>Next item</Button>
            )
          ) : (
            <Button onClick={check} disabled={selected === undefined}>Check answer</Button>
          )}
          {mode !== "mock" ? (
            index === 0 && !show ? (
              <Button variant="ghost" onClick={onExit}>Leave</Button>
            ) : (
              <Button variant="ghost" onClick={finish}>End and save</Button>
            )
          ) : null}
        </div>

        {confirming ? (
          <div className="mt-4 rounded-xl border border-right bg-right-tint p-4" role="alert" aria-labelledby="submit-title">
            <h2 id="submit-title" className="font-semibold text-ink">Submit with {unanswered} unanswered?</h2>
            <p className="mt-1 text-sm text-mute">Unanswered items are marked wrong for the score. You can still go back.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={finish}>Submit now</Button>
              <Button variant="outline" onClick={() => setConfirming(false)}>Keep going</Button>
            </div>
          </div>
        ) : null}
      </div>

      {mode === "mock" ? (
        <aside className="rounded-2xl border bg-card p-4">
          <h2 className="text-sm font-semibold">Question palette</h2>
          <p className="mt-1 text-xs text-mute">{Object.keys(answers).length} answered · {Object.values(examFlags).filter(Boolean).length} flagged</p>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {items.map((entry, position) => {
              const answered = answers[entry.id] !== undefined;
              const flagged = examFlags[entry.id];
              const current = position === index;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => go(position)}
                  aria-label={`Item ${position + 1}${answered ? ", answered" : ", not answered"}${flagged ? ", flagged" : ""}${current ? ", current" : ""}`}
                  aria-current={current ? "true" : undefined}
                  className={cn(
                    "h-10 rounded-lg border text-sm font-semibold",
                    answered ? "border-left bg-left text-white" : "border-border bg-background text-ink",
                    flagged && "ring-2 ring-right",
                    current && "ring-2 ring-ink ring-offset-2 ring-offset-card"
                  )}
                >
                  {position + 1}
                </button>
              );
            })}
          </div>
        </aside>
      ) : (
        <aside className="rounded-2xl border bg-card p-4">
          <h2 className="text-sm font-semibold">This set</h2>
          <ol className="mt-3 space-y-2">
            {items.map((entry, position) => {
              const seen = revealed[entry.id];
              const ok = seen && answers[entry.id] === entry.answer;
              return (
                <li key={entry.id}>
                  <button type="button" onClick={() => go(position)} className="flex w-full items-center gap-2 text-left text-sm">
                    <span className={cn("h-2.5 w-2.5 rounded-full", !seen ? "bg-border" : ok ? "bg-good" : "bg-right")} aria-hidden="true" />
                    <span className={position === index ? "font-semibold text-ink" : "text-mute"}>Item {position + 1}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      )}
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold text-ink">{children}</span>;
}

function ConcernBox({
  note, saved, onNote, onSave,
}: {
  note: string;
  saved: boolean;
  onNote: (value: string) => void;
  onSave: () => void;
}) {
  const id = useId();
  return (
    <form
      className="mt-4 border-t pt-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <label htmlFor={id} className="text-sm font-semibold text-ink">Report a concern about this item</label>
      <textarea
        id={id}
        value={note}
        onChange={(event) => onNote(event.target.value)}
        rows={2}
        maxLength={500}
        placeholder="What looks wrong? Optional."
        className="mt-2 w-full rounded-xl border bg-background px-3 py-2 text-sm text-ink"
      />
      <div className="mt-2 flex items-center gap-3">
        <Button type="submit" size="sm" variant="outline">Save on this device</Button>
        {saved ? <p role="status" className="text-sm text-good-ink">Saved. It stays with your account on this device.</p> : null}
      </div>
    </form>
  );
}

function Results({
  title, items, answers, timed, secondsUsed, onExit, exitLabel, accountId, onSaved,
}: {
  title: string;
  items: Item[];
  answers: Record<string, number>;
  timed: boolean;
  secondsUsed: number;
  onExit: () => void;
  exitLabel: string;
  accountId: string | null;
  onSaved: () => void;
}) {
  const rows = scoreAnswers(items, answers);
  const correct = rows.filter((row) => row.correct).length;
  const skipped = rows.filter((row) => !row.answered).length;
  const subjects = bySubjectScore(items, answers);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 ref={heading} tabIndex={-1} className="font-serif text-4xl font-semibold tracking-tight outline-none">Result</h1>
      <p className="mt-2 text-lg font-semibold text-ink">{title}</p>
      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Score" value={`${correct} / ${items.length}`} />
        <Stat label="Percent" value={`${items.length ? Math.round((correct / items.length) * 100) : 0}%`} />
        <Stat label="Unanswered" value={String(skipped)} />
        {timed ? <Stat label="Time used" value={formatClock(Math.max(0, secondsUsed))} /> : <Stat label="Answered" value={String(items.length - skipped)} />}
      </dl>

      {subjects.length > 1 ? (
        <section className="mt-8" aria-labelledby="subject-score">
          <h2 id="subject-score" className="text-lg font-semibold">Score by subject</h2>
          <ul className="mt-3 space-y-3">
            {subjects.map((subject) => (
              <li key={subject.code}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{subject.code} · {subject.title}</span>
                  <span className="text-mute">{subject.correct}/{subject.total}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-muted">
                  <div className="h-2 rounded-full bg-left" style={{ width: `${subject.total ? (subject.correct / subject.total) * 100 : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-8" aria-labelledby="review-title">
        <h2 id="review-title" className="text-lg font-semibold">Review</h2>
        <ol className="mt-3 space-y-4">
          {rows.map((row, position) => (
            <li key={row.item.id} className="rounded-xl border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-mute">Item {position + 1} · {row.item.code}</p>
              <p className="mt-1 text-sm font-medium leading-relaxed">{row.item.stem}</p>
              <p className={cn("mt-2 text-sm font-semibold", row.correct ? "text-good-ink" : "text-right-ink")}>
                {row.answered
                  ? row.correct
                    ? `Correct: ${LETTERS[row.item.answer]}. ${row.item.options[row.item.answer]}`
                    : `Your answer: ${LETTERS[row.choice as number]}. ${row.item.options[row.choice as number]}`
                  : "Not answered"}
              </p>
              {!row.correct ? (
                <p className="mt-1 text-sm text-ink">Best answer: {LETTERS[row.item.answer]}. {row.item.options[row.item.answer]}</p>
              ) : null}
              <p className="mt-2 text-sm leading-relaxed text-mute">{row.item.why}</p>
              {accountId ? <ReviewConcern itemId={row.item.id} accountId={accountId} onSaved={onSaved} /> : null}
            </li>
          ))}
        </ol>
      </section>
      <Button className="mt-6" onClick={onExit}>{exitLabel}</Button>
    </div>
  );
}

function ReviewConcern({ itemId, accountId, onSaved }: { itemId: string; accountId: string; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const id = useId();
  if (!open) {
    return (
      <button type="button" className="mt-3 text-sm font-semibold text-left-ink underline-offset-4 hover:underline" onClick={() => setOpen(true)}>
        Report a concern
      </button>
    );
  }
  return (
    <form
      className="mt-3"
      onSubmit={(event) => {
        event.preventDefault();
        saveConcern(accountId, itemId, note);
        onSaved();
        setSaved(true);
      }}
    >
      <label htmlFor={id} className="text-sm font-semibold">What looks wrong?</label>
      <textarea id={id} value={note} onChange={(event) => setNote(event.target.value)} rows={2} maxLength={500} className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm" />
      <Button type="submit" size="sm" variant="outline" className="mt-2">Save on this device</Button>
      {saved ? <p role="status" className="mt-2 text-sm text-good-ink">Saved on this device.</p> : null}
    </form>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card px-3 py-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-mute">{label}</dt>
      <dd className="mt-1 text-xl font-semibold text-ink">{value}</dd>
    </div>
  );
}
