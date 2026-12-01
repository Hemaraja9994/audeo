import { cn } from "@/lib/utils";

/** Full-width red/blue edge that separates the header band from the page. */
export function BrandStrip({ className }: { className?: string }) {
  return (
    <div className={cn("flex h-1 w-full", className)} aria-hidden="true">
      <span className="w-1/2 bg-right" />
      <span className="w-1/2 bg-left" />
    </div>
  );
}
