import { HeroAudiogram } from "@/components/hero-audiogram";
import { REFERENCE } from "@/lib/reference";

export function ReferenceView() {
  return (
    <div className="container py-10 pb-16">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-gold-text">Clinic cards</p>
      <h1 className="mt-2 max-w-2xl font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
        The tables audiology exams keep asking for
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-mute">
        A short reference for revision. It does not replace a textbook, a protocol, or clinical judgement. Where two scales exist, the card names which one it is using.
      </p>
      <div className="mt-8 max-w-xl">
        <HeroAudiogram />
      </div>
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {REFERENCE.map((card) => (
          <section key={card.title} className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="text-lg font-semibold">{card.title}</h2>
            {card.note && <p className="mt-2 text-sm leading-relaxed text-mute">{card.note}</p>}
            <dl className="mt-4 divide-y">
              {card.rows.map((row) => (
                <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <dt className="text-sm font-semibold">{row.label}</dt>
                  <dd className="text-sm leading-relaxed text-mute">{row.detail}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
