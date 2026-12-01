import { CONTRIBUTOR_GROUPS } from "@/lib/subjects";
import { cn } from "@/lib/utils";

/** Full team grid. The landing page shows the same groups beside the quality list. */
export function Team() {
  return (
    <section id="team" aria-labelledby="team-title" className="bg-background py-16 sm:py-20">
      <div className="container space-y-8">
        <h2 id="team-title" className="text-3xl font-extrabold tracking-tight text-ink">Contributors</h2>
        {CONTRIBUTOR_GROUPS.map((group, groupIndex) => (
          <div key={group.title}>
            <h3 className={cn("text-xs font-bold uppercase tracking-[0.16em]", groupIndex === 0 ? "text-left-ink" : "text-right-ink")}>
              {group.title}
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.names.map((name) => (
                <li key={name} className="rounded-2xl border border-slate-200 bg-card px-4 py-4 text-center text-sm font-semibold text-ink dark:border-slate-700">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
