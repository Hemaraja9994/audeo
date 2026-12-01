import Link from "next/link";
import { BookOpen, CalendarCheck, SlidersHorizontal, Timer, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FEATURES } from "@/lib/subjects";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

const ICONS: Record<(typeof FEATURES)[number]["icon"], LucideIcon> = {
  syllabus: BookOpen,
  custom: SlidersHorizontal,
  mock: Timer,
  weekly: CalendarCheck,
};

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="bg-muted py-16 sm:py-24">
      <div className="container">
        <SectionHeading id="features-title" eyebrow="Features" title="Four ways to prepare" />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => {
            const Icon = ICONS[f.icon];
            const red = i % 2 === 0;
            return (
              <li key={f.title}>
                <Card className="h-full transition-colors hover:border-left">
                  <CardHeader>
                    <span
                      className={cn(
                        "mb-2 inline-flex h-11 w-11 items-center justify-center rounded-xl",
                        red ? "bg-right-tint text-right-ink" : "bg-left-tint text-left-ink"
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <CardTitle>{f.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-mute">{f.body}</p>
                    <Link href={f.href} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-left-ink">
                      Open
                    </Link>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
