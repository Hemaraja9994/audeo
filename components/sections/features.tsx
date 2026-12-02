import Link from "next/link";
import { BookOpen, ClipboardList, GraduationCap, Timer, type LucideIcon } from "lucide-react";
import { FEATURES } from "@/lib/subjects";

const ICONS: Record<(typeof FEATURES)[number]["icon"], LucideIcon> = {
  syllabus: BookOpen,
  custom: ClipboardList,
  mock: Timer,
  weekly: GraduationCap,
};

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="container py-14">
      <span id="modes" className="block" aria-hidden="true" />
      <h2 id="features-title" className="text-2xl font-bold tracking-tight sm:text-3xl">Four ways to prepare</h2>
      <p className="mt-2 max-w-2xl text-mute">Study at your own pace, chapter by chapter, or sit timed papers the way the real examination runs.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => {
          const Icon = ICONS[f.icon];
          return (
            <li key={f.title} className="flex">
              <Link href={f.href} className="flex w-full flex-col rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-gold hover:shadow-md">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-tint text-ink"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span className="mt-4 font-display text-lg font-semibold">{f.title}</span>
                <span className="mt-1.5 text-sm text-mute">{f.body}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
