import { cn } from "@/lib/utils";

type Tone = "right" | "left";

function toneClass(tone: Tone): { pill: string; dot: string } {
  switch (tone) {
    case "right":
      return {
        pill: "bg-right-tint text-right-dark ring-right/40 dark:text-right-ink",
        dot: "bg-right",
      };
    case "left":
      return {
        pill: "bg-left-tint text-left-dark ring-left/40 dark:text-left-ink",
        dot: "bg-left",
      };
    default: {
      const unexpected: never = tone;
      throw new Error(`Unknown heading tone: ${String(unexpected)}`);
    }
  }
}

/**
 * Shared section and page title. A coloured pill, a serif title, and a red-then-blue bar.
 */
export function MarkedHeading({
  as: Tag = "h2",
  id,
  eyebrow,
  title,
  lede,
  tone = "right",
  className,
}: {
  as?: "h1" | "h2";
  id?: string;
  eyebrow: string;
  title: string;
  lede?: string;
  tone?: Tone;
  className?: string;
}) {
  const toneClasses = toneClass(tone);
  return (
    <div className={cn("max-w-2xl", className)}>
      <p
        className={cn(
          "inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.16em] ring-1",
          toneClasses.pill
        )}
      >
        <span aria-hidden="true" className={cn("h-1.5 w-1.5 shrink-0 rounded-full", toneClasses.dot)} />
        <span className="truncate">{eyebrow}</span>
      </p>
      <Tag
        id={id}
        className={cn(
          "mt-3 font-serif font-semibold tracking-tight text-ink",
          Tag === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"
        )}
      >
        {title}
      </Tag>
      <div className="mt-3 flex h-1 w-24 overflow-hidden rounded-full" aria-hidden="true">
        <span className="w-2/3 bg-right" />
        <span className="w-1/3 bg-left" />
      </div>
      {lede && <p className="mt-4 text-base leading-relaxed text-mute">{lede}</p>}
    </div>
  );
}
