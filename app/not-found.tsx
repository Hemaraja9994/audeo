import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container py-20">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-right-ink">404</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight">That page is not on Audeo</h1>
      <p className="mt-3 max-w-lg text-mute">The address may be mistyped. The home page, the subjects and the practice app are still here.</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center font-semibold text-left-ink">
        Back to the home page
      </Link>
    </div>
  );
}
