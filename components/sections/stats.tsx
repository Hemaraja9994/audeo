import { STATS } from "@/lib/subjects";
import { cn } from "@/lib/utils";

export function Stats() {
  return (
    <section aria-label="At a glance" className="border-y bg-background">
      <dl className="container grid grid-cols-2 gap-px py-2 md:grid-cols-4">
        {STATS.map((s, i) => (
          <div key={s.label} className="flex flex-col items-center px-3 py-6 text-center">
            <dt className="order-2 mt-1 text-sm text-mute">{s.label}</dt>
            <dd className={cn("order-1 text-3xl font-bold tracking-tight sm:text-4xl", i % 2 ? "text-left-ink" : "text-right-ink")}>
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
