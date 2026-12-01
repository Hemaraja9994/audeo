import Link from "next/link";
import { CircleCheck, Download } from "lucide-react";
import { QUALITY } from "@/lib/subjects";
import { SectionHeading } from "./section-heading";

export function Quality() {
  return (
    <section id="quality" aria-labelledby="quality-title" className="bg-right-tint py-16 sm:py-24">
      <div className="container">
        <SectionHeading id="quality-title" eyebrow="Quality standards" title="Every item is built to a blueprint" tone="left" />
        <div className="mt-8 max-w-xl">
          <p className="text-sm text-mute">Difficulty mix the bank is built towards</p>
          <div className="mt-2 flex h-11 overflow-hidden rounded-xl text-xs font-semibold">
            <div className="flex flex-[36] items-center bg-left-tint px-3 text-left-ink">Easy 36</div>
            <div className="flex flex-[45] items-center bg-left px-3 text-white">Moderate 45</div>
            <div className="flex flex-[19] items-center bg-right px-2 text-white">Difficult 19</div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            {["Remember", "Understand", "Apply", "Analyse"].map((level) => (
              <span key={level} className="rounded-lg border px-3 py-2">{level}</span>
            ))}
          </div>
        </div>
        <ul className="mt-10 grid max-w-4xl gap-4 md:grid-cols-2">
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
