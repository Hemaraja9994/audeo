"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";

/**
 * Wraps a live paper: blocks copying, right-click and printing, and tiles the student's email
 * across the questions as a faint watermark. This protects the book's question bank.
 */
export function ProtectedPaper({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const mark = user?.email ?? "Audeo";
  const tile = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='140'><text x='10' y='80' transform='rotate(-18 130 70)' font-family='sans-serif' font-size='13' fill='rgba(120,110,130,0.13)'>${mark.replace(/[<>&'"]/g, "")}</text></svg>`
  );
  const stop = (e: React.SyntheticEvent) => e.preventDefault();
  return (
    <div
      className="protected-paper relative select-none"
      onCopy={stop}
      onCut={stop}
      onContextMenu={stop}
      onDragStart={stop}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[26px]"
        style={{ backgroundImage: `url("data:image/svg+xml,${tile}")` }}
      />
    </div>
  );
}
