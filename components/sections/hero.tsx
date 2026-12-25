import Link from "next/link";
import { ArrowRight, BookOpen, Download, Layers, Library, LogIn, Sparkles, Target } from "lucide-react";
import { REFERENCE_BOOKS_COUNT, REFERENCE_BOOKS_TOTAL, REFERENCE_BOOKS_URL } from "@/lib/reference-books";
import { STATS } from "@/lib/subjects";

const ICONS = [Library, BookOpen, Layers, Target];
const TONES = ["bg-brand-tint text-[#3A2846]", "bg-[#FFF4D1] text-[#7A5300]", "bg-[#EBF2FB] text-[#1D4F91]", "bg-[#E4F1E6] text-[#1D6433]"];

/** Praxis SLP-style hero: aubergine band, yellow highlight, white stat cards and a curved edge. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="praxis-hero relative overflow-hidden text-white">
      <div className="praxis-dots pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container relative pt-6">
        <a href={REFERENCE_BOOKS_URL} className="flex flex-col gap-3 rounded-2xl border-2 border-[#FFC629] bg-[#FFF4D1] p-4 text-[#1E1424] shadow-lg transition hover:bg-white sm:flex-row sm:items-center sm:px-5">
          <span className="w-fit shrink-0 rounded-full bg-[#7A5300] px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">New</span>
          <span className="flex-1">
            <span className="block font-display text-lg font-bold leading-snug">Prepare book-wise: six audiology subjects</span>
            <span className="block text-sm text-[#5E5566]">
              {REFERENCE_BOOKS_TOTAL.toLocaleString("en-IN")} MCQs from {REFERENCE_BOOKS_COUNT} reference books, with chapter practice, timed tests and answer keys.
            </span>
          </span>
          <span className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-xl bg-[#1E1424] px-4 font-semibold text-[#FFC629]">
            Choose your book <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </a>
      </div>
      <div className="container relative grid items-center gap-10 pb-10 pt-12 sm:pt-16 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-[#FFC629]" aria-hidden="true" /> Praxis Series · BASLP
          </span>
          <h1 id="hero-title" className="mt-5 text-4xl font-bold leading-[1.1] sm:text-6xl">
            Praxis in
            <br />
            <span className="text-[#FFC629]">Audiology</span>
          </h1>
          <p className="mt-6 max-w-xl text-base text-[#E8DFEE] sm:text-lg">
            The online examination &amp; self-paced learning portal for <b className="text-white">BASLP entrance and job-entry examinations</b>.
          </p>
          <div className="mt-6 max-w-md rounded-2xl border border-white/20 bg-white/10 p-4 text-sm backdrop-blur">
            <div className="text-[11px] font-bold uppercase tracking-[.2em] text-[#FFC629]">Mapped to the RCI B.ASLP curriculum</div>
            <div className="mt-1.5 text-[#F3EEF6]">Learn chapter by chapter, build your own practice, sit timed mock papers and weekly faculty tests.</div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-semibold text-[#1E1424] shadow-sm hover:bg-[#FFF4D1]">
              Create free account <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/login" className="inline-flex items-center gap-2 rounded-xl border border-white/50 px-6 py-3 text-base font-semibold text-white hover:bg-white/10">
              <LogIn className="h-4 w-4" aria-hidden="true" /> I already have an account
            </Link>
          </div>
          <Link href="/install" className="mt-3 inline-flex items-center gap-2 rounded-xl border border-white/50 px-5 py-2.5 font-semibold text-white hover:bg-white/10">
            <Download className="h-4 w-4" aria-hidden="true" /> Install app
          </Link>
        </div>
        <dl className="grid grid-cols-2 gap-4">
          {STATS.map((stat, i) => {
            const Icon = ICONS[i] ?? Library;
            return (
              <div key={stat.label} className="flex flex-col rounded-2xl border border-white/40 bg-white/95 p-5 text-[#1E1424] shadow-[0_18px_40px_-18px_rgba(0,0,0,.5)]">
                <span className={`order-1 grid h-9 w-9 place-items-center rounded-lg ${TONES[i]}`}><Icon className="h-4 w-4" aria-hidden="true" /></span>
                <dd className="order-2 mt-4 font-display text-3xl font-bold">{stat.value}</dd>
                <dt className="order-3 text-sm text-[#5E5566]">{stat.label}</dt>
              </div>
            );
          })}
        </dl>
      </div>
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="relative block h-10 w-full text-background sm:h-14" aria-hidden="true">
        <path d="M0 60L60 50C120 40 240 20 360 15C480 10 600 20 720 25C840 30 960 30 1080 25C1200 20 1320 10 1380 5L1440 0V60H0Z" fill="currentColor" />
      </svg>
    </section>
  );
}
