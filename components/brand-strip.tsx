import { cn } from "@/lib/utils";

/** Full-width yellow edge that separates the aubergine header band from the page. */
export function BrandStrip({ className }: { className?: string }) {
  return (
    <div className={cn("flex h-1 w-full", className)} aria-hidden="true">
      <span className="w-full bg-gold" />
    </div>
  );
}
