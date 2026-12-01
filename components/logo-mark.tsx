import { cn } from "@/lib/utils";

/**
 * Audeo brand mark — a 2 × 2 audiogram symbol grid:
 * red O (right ear) top-left, blue X (left ear) bottom-right.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("h-8 w-8 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="none"
    >
      <rect x="1" y="1" width="30" height="30" rx="8" className="fill-background stroke-border" strokeWidth="1.5" />
      <path d="M16 4v24M4 16h24" className="stroke-border" strokeWidth="1" />
      <circle cx="10" cy="10" r="3.6" className="stroke-right-ink" strokeWidth="2.2" />
      <path d="M18.6 18.6l6.8 6.8M25.4 18.6l-6.8 6.8" className="stroke-left-ink" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ withTagline = true }: { withTagline?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-xl font-semibold tracking-tight text-ink">Audeo</span>
        {withTagline && (
          <span className="mt-1 text-[11px] font-medium text-mute sm:text-xs">Praxis Series · BASLP Audiology</span>
        )}
      </span>
    </span>
  );
}
