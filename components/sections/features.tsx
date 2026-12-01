import Link from "next/link";
import { BookOpen, CalendarCheck, SlidersHorizontal, Timer, type LucideIcon } from "lucide-react";
import { FEATURES } from "@/lib/subjects";
import { cn } from "@/lib/utils";

const ICONS: Record<(typeof FEATURES)[number]["icon"], LucideIcon> = {
  syllabus: BookOpen,
  custom: SlidersHorizontal,
  mock: Timer,
  weekly: CalendarCheck,
};

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="bg-background py-16 sm:py-20">
      <div className="container">
        <h2 id="features-title" className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Four ways to prepare</h2>
        <p className="mt-2 max-w-2xl text-base text-mute">Study at your own pace, chapter by chapter, or sit timed papers the way the examination runs.</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature, index) => {
            const Icon = ICONS[feature.icon];
            const red = index % 2 === 0;
            return (
              <li key={feature.title}>
                <Link
                  href={feature.href}
                  className="flex h-full flex-col rounded-3xl border border-slate-200/80 bg-card p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700"
                >
                  <span className={cn("inline-flex h-11 w-11 items-center justify-center rounded-2xl", red ? "bg-right-tint text-right-ink" : "bg-left-tint text-left-ink")}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="mt-4 text-lg font-bold text-ink">{feature.title}</span>
                  <span className="mt-2 flex-1 text-sm leading-relaxed text-mute">{feature.body}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
