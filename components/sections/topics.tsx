import Link from "next/link";
import { CLINICAL_TOPICS } from "@/lib/topics";

/** Landing-page links into a Practice session for one clinical topic. */
export function Topics() {
  return (
    <section id="topics" aria-labelledby="topics-title" className="border-t bg-card py-14">
      <div className="container">
        <h2 id="topics-title" className="text-2xl font-bold tracking-tight sm:text-3xl">Practise by clinical topic</h2>
        <p className="mt-2 max-w-2xl text-mute">
          Vestibular items are spread across subjects. Tinnitus and hyperacusis sit inside aural rehabilitation and in other courses too.
          Open a topic, then combine it with a subject in Practice.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {CLINICAL_TOPICS.map((topic) => (
            <Link
              key={topic.id}
              href={`/practice?topic=${topic.id}`}
              className="flex min-h-11 flex-col rounded-2xl border bg-background p-5 text-left shadow-sm transition hover:border-gold hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <span className="text-[11px] font-bold uppercase tracking-[.2em] text-gold-text">Clinical topic</span>
              <span className="mt-1 font-display text-lg font-semibold">{topic.label}</span>
              <span className="mt-1.5 text-sm text-mute">{topic.blurb}</span>
              <span className="mt-4 text-sm font-semibold text-left-ink">
                {topic.total.toLocaleString("en-IN")} MCQs · Practise this topic
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
