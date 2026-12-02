import Link from "next/link";

export function InstallBand() {
  return (
    <section aria-labelledby="install-band-title" className="container pb-16">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-header px-6 py-8 text-header-ink sm:px-10 sm:py-12">
        <div className="max-w-xl">
          <h2 id="install-band-title" className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Install Audeo on your phone
          </h2>
          <p className="mt-3 text-base leading-relaxed text-header-mute">
            Android, iPhone, iPad and desktop. Add it to your home screen. Pages you have opened stay available offline. Saving a score needs a connection.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/install" className="inline-flex min-h-12 items-center rounded-xl bg-gold px-5 font-semibold text-gold-ink">
            Install app
          </Link>
          <Link href="/signup" className="inline-flex min-h-12 items-center rounded-xl border-2 border-header-ink px-5 font-semibold text-header-ink">
            Create free account
          </Link>
        </div>
      </div>
    </section>
  );
}
