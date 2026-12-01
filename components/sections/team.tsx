import { TEAM } from "@/lib/subjects";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

export function Team() {
  return (
    <section id="team" aria-labelledby="team-title" className="py-16 sm:py-24">
      <div className="container">
        <SectionHeading id="team-title" eyebrow="Team" title="Editorial team" tone="left" />
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((name, i) => (
            <li
              key={name}
              className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-5 py-6 text-center text-base font-semibold text-ink shadow-sm"
            >
              <span aria-hidden="true" className={cn("h-1 w-8 rounded-full", i % 2 ? "bg-left" : "bg-right")} />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
