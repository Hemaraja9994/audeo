import { BookOpen, ExternalLink, ShoppingCart } from "lucide-react";
import { BOOKS } from "@/lib/books";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/** "Get the book" section on the landing page: this site's book, then the sister title. */
export function BookSection() {
  const main = BOOKS.aud;
  const sister = BOOKS.slp;
  return (
    <section id="book" aria-labelledby="book-title" className="container scroll-mt-20 py-14">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-text">Get the book</p>
      <h2 id="book-title" className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Prefer a Kindle or printed copy?</h2>
      <p className="mt-2 max-w-2xl text-mute">
        All 2,000 syllabus questions on Audeo are also in the book, with answers, explanations and references.
        Buy the Kindle eBook on Amazon.in, or the A4 paperback from Amazon.com.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-6 rounded-2xl border bg-card p-6 shadow-sm sm:flex-row">
          <img src={main.cover} alt={`Cover of ${main.title}`} width={400} height={640}
            className="mx-auto w-36 shrink-0 rounded-lg shadow-md sm:mx-0 sm:w-40" loading="lazy" />
          <div className="min-w-0">
            <h3 className="font-display text-xl font-bold text-ink">{main.title}</h3>
            <p className="mt-1 text-mute">{main.subtitle}</p>
            <p className="mt-2 text-sm text-mute">Paperback ISBN {main.isbn}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={main.kindle} {...ext} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gold px-5 font-semibold text-gold-ink">
                <BookOpen className="h-4 w-4" aria-hidden="true" /> Kindle eBook · Amazon.in
              </a>
              <a href={main.paperback} {...ext} className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-ink px-5 font-semibold text-ink">
                <ShoppingCart className="h-4 w-4" aria-hidden="true" /> Paperback · Amazon.com
              </a>
            </div>
            <p className="mt-3 text-xs text-mute">The paperback is printed and shipped by Amazon&apos;s international stores.</p>
          </div>
        </div>

        <div className="flex gap-4 rounded-2xl border bg-card p-5 shadow-sm">
          <img src={sister.cover} alt={`Cover of ${sister.title}`} width={400} height={640}
            className="w-20 shrink-0 self-start rounded-md shadow-sm" loading="lazy" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-text">Also in the Praxis Series</p>
            <h3 className="mt-1 font-display text-lg font-bold text-ink">{sister.title}</h3>
            <p className="mt-1 text-sm text-mute">{sister.subtitle}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-semibold">
              <a href={sister.kindle} {...ext} className="text-left-ink hover:underline">Kindle</a>
              <a href={sister.paperback} {...ext} className="text-left-ink hover:underline">Paperback</a>
              <a href={sister.site} {...ext} className="inline-flex items-center gap-1 text-left-ink hover:underline">
                Practise online <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
