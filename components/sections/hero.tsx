import Link from "next/link";
import { ArrowRight, BookOpen, Download, GraduationCap, Layers, ListChecks } from "lucide-react";
import { STATS, TOTAL_CHAPTERS, TOTAL_MCQS } from "@/lib/subjects";

const ICONS = [ListChecks, BookOpen, Layers, GraduationCap];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#9f1239] text-white">
      <div className="audeo-dots absolute inset-0" aria-hidden="true" />
      <div className="container relative grid items-center gap-10 py-14 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-white ring-1 ring-white/25">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-red-400" />
            Praxis Series · BASLP Audiology
          </p>
          <h1 id="hero-title" className="mt-5 max-w-xl text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">
            Praxis in
            <span className="block text-red-300">Audiology</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
            The online examination and self-paced learning portal for BASLP entrance and job-entry examinations.
          </p>
          <div className="mt-6 max-w-lg rounded-2xl bg-white/10 p-4 ring-1 ring-white/20 backdrop-blur-sm">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-red-200">Mapped to the RCI B.ASLP curriculum</p>
            <p className="mt-2 text-sm leading-relaxed text-white/90">
              {TOTAL_MCQS.toLocaleString("en-IN")} MCQs across {TOTAL_CHAPTERS} chapters. Learn by chapter, build a practice set, or sit a timed paper.
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-5 font-semibold text-slate-900 shadow-sm transition hover:bg-red-50">
              Create free account <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-full bg-white/10 px-5 font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/20">
              I already have an account
            </Link>
          </div>
          <Link href="/install" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white/90 underline-offset-4 hover:underline">
            <Download className="h-4 w-4" aria-hidden="true" />
            Install app
          </Link>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          {STATS.map((stat, index) => {
            const Icon = ICONS[index] ?? ListChecks;
            return (
              <div key={stat.label} className="rounded-3xl bg-white/95 p-5 text-slate-900 shadow-lg shadow-slate-900/20">
                <Icon className="h-5 w-5 text-left-ink" aria-hidden="true" />
                <dd className="mt-3 text-3xl font-extrabold tracking-tight">{stat.value}</dd>
                <dt className="mt-1 text-sm text-slate-500">{stat.label}</dt>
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
