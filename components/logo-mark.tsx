import { cn } from "@/lib/utils";

/**
 * Audeo brand mark — a 2 × 2 audiogram symbol grid:
 * red O (right ear) top-left, blue X (left ear) bottom-right.
 */
export function LogoMark({ className, title, onDark = false }: { className?: string; title?: string; onDark?: boolean }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("h-8 w-8 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="none"
    >
      <rect x="1" y="1" width="30" height="30" rx="8" className={onDark ? "fill-[#FFFFFF] stroke-[#E4DFE8]" : "fill-background stroke-border"} strokeWidth="1.5" />
      <path d="M16 4v24M4 16h24" className={onDark ? "stroke-[#E4DFE8]" : "stroke-border"} strokeWidth="1" />
      <circle cx="10" cy="10" r="3.6" className={onDark ? "stroke-[#C62828]" : "stroke-right-ink"} strokeWidth="2.2" />
      <path d="M18.6 18.6l6.8 6.8M25.4 18.6l-6.8 6.8" className={onDark ? "stroke-[#1E5AA8]" : "stroke-left-ink"} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ withTagline = true, onDark = false }: { withTagline?: boolean; onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark onDark={onDark} />
      <span className="flex flex-col leading-none">
        <span className={cn("font-serif text-xl font-semibold tracking-tight", onDark ? "text-white" : "text-ink")}>Audeo</span>
        {withTagline && (
          <span className={cn("mt-1 text-[11px] font-medium sm:text-xs", onDark ? "hidden text-header-mute sm:block" : "text-mute")}>
            Praxis Series · BASLP Audiology
          </span>
        )}
      </span>
    </span>
  );
}
