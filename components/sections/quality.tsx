import { CircleCheck } from "lucide-react";
import { QUALITY, TEAM } from "@/lib/subjects";

export function Quality() {
  return (
    <section id="quality" aria-labelledby="quality-title" className="bg-background py-16 sm:py-20">
      <div className="container grid items-start gap-8 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          <h2 id="quality-title" className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Every item is built to a blueprint</h2>
          <ul className="mt-6 space-y-3">
            {QUALITY.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink">
                <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-left-ink" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <aside id="team" className="rounded-3xl border border-slate-200 bg-card p-6 shadow-sm dark:border-slate-700">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-right-ink">Editorial team</p>
          <p className="mt-1 text-sm text-mute">Contributors</p>
          <ul className="mt-4 space-y-2">
            {TEAM.map((name) => (
              <li key={name} className="font-semibold text-ink">{name}</li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
