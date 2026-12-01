import Link from "next/link";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroAudiogram } from "@/components/hero-audiogram";
import { TOTAL_MCQS } from "@/lib/subjects";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="container grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-left-ink">Latin · “I hear”</p>
          <h1 id="hero-title" className="mt-3 font-serif text-6xl font-semibold tracking-tight text-ink sm:text-7xl">
            Audeo
          </h1>
          <p className="mt-3 text-lg font-medium text-ink sm:text-xl">Praxis Series · BASLP Audiology</p>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-mute sm:text-lg">
            {TOTAL_MCQS.toLocaleString("en-IN")} MCQs for BASLP entrance and audiology/SLP job-entry exams, mapped to the
            RCI B.ASLP curriculum (2024-25).
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/signup">Create free account</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/login">I already have an account</Link>
            </Button>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            <Link href="#try" className="rounded-md text-sm font-semibold text-left-ink underline-offset-4 hover:underline">
              Try an item
            </Link>
            <Link href="/install" className="inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-left-ink underline-offset-4 hover:underline">
              <Download className="h-4 w-4" aria-hidden="true" />
              Install app
            </Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-lg lg:max-w-none">
          <HeroAudiogram />
        </div>
      </div>
    </section>
  );
}
