import { cn } from "@/lib/utils";

export function SectionHeading({
  id, eyebrow, title, lede, className,
}: { id: string; eyebrow: string; title: string; lede?: string; className?: string }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-left-ink">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h2>
      {lede && <p className="mt-3 text-base leading-relaxed text-ink/75">{lede}</p>}
    </div>
  );
}
