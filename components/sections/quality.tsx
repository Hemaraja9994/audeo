import Link from "next/link";
import { CircleCheck, Download } from "lucide-react";
import { QUALITY } from "@/lib/subjects";
import { SectionHeading } from "./section-heading";

export function Quality() {
  return (
    <section id="quality" aria-labelledby="quality-title" className="bg-right-tint py-16 sm:py-24">
      <div className="container">
        <SectionHeading id="quality-title" eyebrow="Quality standards" title="Every item is built to a blueprint" />
        <div className="mt-8 max-w-xl">
          <p className="text-sm font-semibold text-ink">Difficulty mix across the bank</p>
          <div className="mt-3 flex h-11 overflow-hidden rounded-xl text-xs font-semibold" aria-hidden="true">
            <div className="flex w-[36%] items-center justify-center bg-left-tint text-left-ink">Easy 36</div>
            <div className="flex w-[45%] items-center justify-center bg-muted text-ink">Mod. 45</div>
            <div className="flex w-[19%] items-center justify-center bg-right-tint text-right-ink">19</div>
          </div>
          <p className="mt-2 text-sm text-mute">About 36% easy, 45% moderate and 19% difficult. Bloom level is tagged on every item.</p>
        </div>
        <ul className="mt-8 grid max-w-4xl gap-4 md:grid-cols-2">
          {QUALITY.map((q) => (
            <li key={q} className="flex gap-3 rounded-xl bg-card p-4 text-sm leading-relaxed text-ink shadow-sm ring-1 ring-border">
              <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-right-ink" aria-hidden="true" />
              <span>{q}</span>
            </li>
          ))}
        </ul>
        <Link
          href="/install"
          className="mt-8 inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-left-ink underline-offset-4 hover:underline"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Install app
        </Link>
      </div>
    </section>
  );
}
