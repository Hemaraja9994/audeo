import Link from "next/link";
import { STATS, TOTAL_CHAPTERS, TOTAL_MCQS } from "@/lib/subjects";
import { HeroPlayerCard } from "@/components/hero-player-card";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="arcade-glow relative overflow-hidden">
      <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(100%,460px),1fr))] items-center gap-12 px-4 pb-10 pt-8 sm:px-[clamp(16px,4vw,48px)] sm:pt-[clamp(28px,6vw,72px)]">
        <div className="arcade-up">
          <Link
            href="/weekly"
            className="inline-flex items-center gap-2 rounded-full border bg-muted px-3.5 py-1.5 font-mono text-xs font-bold text-gold-text"
          >
            <span aria-hidden="true" className="arcade-pulse h-2 w-2 rounded-full bg-[#4C9A62]" />
            THIS WEEK&apos;S TEST IS LIVE
          </Link>
          <h1
            id="hero-title"
            className="mt-5 text-[clamp(46px,7vw,88px)] font-extrabold leading-[.95] tracking-[-.04em] [text-wrap:balance]"
          >
            Praxis in <span className="text-gold-text">Audiology</span>
          </h1>
          <p className="mt-5 max-w-[520px] text-[19px] leading-normal text-mute [text-wrap:pretty]">
            The online examination and self-paced learning portal for BASLP entrance and job-entry examinations.{" "}
            {TOTAL_MCQS.toLocaleString("en-IN")} MCQs across {TOTAL_CHAPTERS} chapters, mapped to the RCI B.ASLP curriculum.
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link
              href="/signup"
              className="arcade-press rounded-2xl bg-gold px-6 py-4 text-[17px] font-extrabold text-gold-ink [--sh:#B88A00]"
            >
              Start playing, it&apos;s free
            </Link>
            <a href="#try" className="arcade-press rounded-2xl border bg-muted px-6 py-4 text-[17px] font-bold text-ink">
              Try a question ↓
            </a>
          </div>
          <p className="mt-5 text-sm text-mute">
            Already playing?{" "}
            <Link href="/login" className="font-semibold text-left-ink underline underline-offset-4">Log in</Link>
            {" · "}
            <Link href="/install" className="font-semibold text-left-ink underline underline-offset-4">Install the app</Link>
          </p>
        </div>

        <HeroPlayerCard />
      </div>

      <div className="mx-auto max-w-[1240px] px-4 sm:px-[clamp(16px,4vw,48px)]">
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3.5">
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col rounded-[20px] border bg-card px-5 py-5">
              <dd className="order-1 text-[42px] font-extrabold leading-tight tracking-[-.03em] text-gold-text">{stat.value}</dd>
              <dt className="order-2 mt-0.5 text-sm text-mute">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
