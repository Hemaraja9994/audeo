import Link from "next/link";
import { ArrowRight, BookOpen, Download, GraduationCap, Layers, ListChecks } from "lucide-react";
import { STATS, TOTAL_CHAPTERS, TOTAL_MCQS } from "@/lib/subjects";

const ICONS = [ListChecks, BookOpen, Layers, GraduationCap];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b bg-background text-ink">
      <div className="container relative grid items-center gap-10 py-14 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-brand-tint px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink ring-1 ring-ink/15">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
            Praxis Series · BASLP Audiology
          </p>
          <h1 id="hero-title" className="mt-5 max-w-xl font-serif text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">
            Praxis in
            <span className="mt-2 block"><span className="rounded-md bg-gold px-2 text-gold-ink [box-decoration-break:clone]">Audiology</span></span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink sm:text-lg">
            The online examination and self-paced learning portal for BASLP entrance and job-entry examinations.
          </p>
          <div className="mt-6 max-w-lg rounded-2xl border bg-muted p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold-text">Mapped to the RCI B.ASLP curriculum</p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              {TOTAL_MCQS.toLocaleString("en-IN")} MCQs across {TOTAL_CHAPTERS} chapters. Learn by chapter, build a practice set, or sit a timed paper.
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-5 font-semibold text-brand-ink shadow-sm transition hover:bg-brand-dark">
              Create free account <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-full border-2 border-ink px-5 font-semibold text-ink transition hover:bg-brand-tint">
              I already have an account
            </Link>
          </div>
          <Link href="/install" className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-left-ink underline underline-offset-4">
            <Download className="h-4 w-4" aria-hidden="true" />
            Install app
          </Link>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          {STATS.map((stat, index) => {
            const Icon = ICONS[index] ?? ListChecks;
            return (
              <div key={stat.label} className="rounded-3xl border bg-card p-5 text-ink shadow-sm">
                <span className="inline-grid h-9 w-9 place-items-center rounded-xl bg-gold text-gold-ink"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <dd className="mt-3 text-3xl font-extrabold tracking-tight">{stat.value}</dd>
                <dt className="mt-1 text-sm text-mute">{stat.label}</dt>
              </div>
            );
          })}
        </dl>
      </div>
      <svg className="relative block h-12 w-full text-background sm:h-16" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" d="M0 48c240 32 480-32 720 0s480 32 720 0V80H0Z" />
      </svg>
    </section>
  );
}
