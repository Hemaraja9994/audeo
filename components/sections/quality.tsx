import { CircleCheck } from "lucide-react";
import { QUALITY } from "@/lib/subjects";

export function Quality() {
  return (
    <section id="quality" aria-labelledby="quality-title" className="bg-background py-16 sm:py-20">
      <div className="container">
        <h2 id="quality-title" className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Every item is built to a blueprint</h2>
        <ul className="mt-6 max-w-3xl space-y-3">
          {QUALITY.map((item) => (
            <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink">
              <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-left-ink" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
