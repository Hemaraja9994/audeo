"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BLOOMS, DIFFICULTIES, type Bloom, type Difficulty } from "@/lib/bank";
import { SEMESTERS, SUBJECTS, type Semester } from "@/lib/subjects";
import { defaultFilters, drawItems, matchingItems, SESSION_SIZES, type PracticeFilters } from "@/lib/study";
import { cn } from "@/lib/utils";
import { Runner } from "./runner";
import { useAccount } from "./use-account";

function initialFilters(params: URLSearchParams): PracticeFilters {
  const filters = defaultFilters();
  const subject = params.get("subject");
  const bloom = params.get("bloom");
  if (subject && SUBJECTS.some((entry) => entry.code === subject)) filters.subjects = [subject];
  if (bloom && BLOOMS.includes(bloom as Bloom)) filters.blooms = [bloom as Bloom];
  if (params.get("mistakes") === "1") filters.mistakesOnly = true;
  if (params.get("case") === "1") filters.caseOnly = true;
  return filters;
}

export function PracticeDesk() {
  const params = useSearchParams();
  const { progress } = useAccount();
  const [filters, setFilters] = useState(() => initialFilters(params));
  const [paper, setPaper] = useState<ReturnType<typeof drawItems> | null>(null);
  const matches = useMemo(() => matchingItems(filters, progress), [filters, progress]);

  if (paper) {
    return (
      <Runner
        title="Custom practice"
        items={paper}
        mode="practice"
        onExit={() => setPaper(null)}
        exitLabel="Back to filters"
      />
    );
  }

  function toggleSemester(semester: Semester) {
    setFilters((current) => ({
      ...current,
      semesters: current.semesters.includes(semester)
        ? current.semesters.filter((entry) => entry !== semester)
        : [...current.semesters, semester],
    }));
  }
  function toggleSubject(code: string) {
    setFilters((current) => ({
      ...current,
      subjects: current.subjects.includes(code)
        ? current.subjects.filter((entry) => entry !== code)
        : [...current.subjects, code],
    }));
  }
  function toggleDifficulty(value: Difficulty) {
    setFilters((current) => ({
      ...current,
      difficulties: current.difficulties.includes(value)
        ? current.difficulties.filter((entry) => entry !== value)
        : [...current.difficulties, value],
    }));
  }
  function toggleBloom(value: Bloom) {
    setFilters((current) => ({
      ...current,
      blooms: current.blooms.includes(value)
        ? current.blooms.filter((entry) => entry !== value)
        : [...current.blooms, value],
    }));
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Build your own practice</h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        Leave a group untouched to include everything in it. The count below is the sample items that match, not the full book.
      </p>

      <FilterGroup label="Semester">
        {SEMESTERS.map((semester) => (
          <Chip key={semester} pressed={filters.semesters.includes(semester)} onClick={() => toggleSemester(semester)}>
            Semester {semester}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup label="Subject">
        {SUBJECTS.map((subject) => (
          <Chip key={subject.code} pressed={filters.subjects.includes(subject.code)} onClick={() => toggleSubject(subject.code)}>
            {subject.code}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup label="Difficulty">
        {DIFFICULTIES.map((value) => (
          <Chip key={value} pressed={filters.difficulties.includes(value)} onClick={() => toggleDifficulty(value)}>{value}</Chip>
        ))}
      </FilterGroup>
      <FilterGroup label="Bloom level">
        {BLOOMS.map((value) => (
          <Chip key={value} pressed={filters.blooms.includes(value)} onClick={() => toggleBloom(value)}>{value}</Chip>
        ))}
      </FilterGroup>
      <FilterGroup label="Include">
        <Chip pressed={filters.caseOnly} onClick={() => setFilters((current) => ({ ...current, caseOnly: !current.caseOnly }))}>Case-based only</Chip>
        <Chip pressed={filters.unseenOnly} onClick={() => setFilters((current) => ({ ...current, unseenOnly: !current.unseenOnly }))}>Unseen items</Chip>
        <Chip pressed={filters.mistakesOnly} onClick={() => setFilters((current) => ({ ...current, mistakesOnly: !current.mistakesOnly }))}>Past mistakes</Chip>
      </FilterGroup>
      <FilterGroup label="Session size">
        {SESSION_SIZES.map((size) => (
          <Chip key={size} pressed={filters.size === size} onClick={() => setFilters((current) => ({ ...current, size }))}>{size}</Chip>
        ))}
      </FilterGroup>

      <p className="mt-6 text-sm font-semibold" role="status">
        {matches.length.toLocaleString("en-IN")} matching {matches.length === 1 ? "item" : "items"}
        {filters.unseenOnly && filters.mistakesOnly ? " — past mistakes have already been seen, so these two filters together are usually empty." : ""}
      </p>
      <Button className="mt-4" disabled={!matches.length} onClick={() => setPaper(drawItems(matches, filters.size))}>
        Start practice
      </Button>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-6">
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-2 text-sm font-semibold",
        pressed ? "border-ink bg-ink text-background" : "border-border bg-card text-ink"
      )}
    >
      {children}
    </button>
  );
}
