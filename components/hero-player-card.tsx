"use client";

import { levelOf, useGame } from "@/lib/game";

/** Mock-exam palette preview: 1 = answered, 2 = current, 3 = flagged, 0 = not yet. */
const PALETTE = [1, 1, 1, 0, 1, 2, 1, 1, 0, 1, 1, 3, 0, 0, 0];
const CELL: Record<number, string> = {
  0: "bg-muted text-mute [--sh:#0A070C]",
  1: "bg-gold text-gold-ink [--sh:#B88A00]",
  2: "bg-[#F1ECF4] text-[#1E1424] [--sh:#8F8399]",
  3: "bg-right text-white [--sh:#7A1616]",
};

export function HeroPlayerCard() {
  const game = useGame();
  const fresh = game.answered === 0;
  // Before the visitor plays, show the design's sample player; after, show their own progress.
  const xp = fresh ? 6680 : game.xp;
  const { level, into, need, pct } = levelOf(xp);
  const streak = fresh ? 12 : game.streak;
  const right = fresh ? 9 : game.correct;
  const wrong = fresh ? 2 : game.answered - game.correct;

  return (
    <div className="relative min-h-[400px]" aria-label={fresh ? "Sample player card" : "Your progress on this device"}>
      <div className="arcade-pop absolute inset-0 m-auto box-border h-[400px] w-[min(100%,440px)] rounded-[28px] border bg-card p-6 shadow-[0_30px_60px_rgba(0,0,0,.45)]">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold text-mute">LEVEL {level}{fresh ? " · B2.2" : ""}</span>
          <span className="rounded-lg bg-gold px-2.5 py-1 font-mono text-xs font-bold text-gold-ink">
            {streak}-DAY STREAK
          </span>
        </div>
        <div className="mt-3.5 h-3.5 overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-gradient-to-r from-[#FFC629] to-[#FFDD75] transition-[width] duration-700" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1.5 font-mono text-xs text-mute">{into} / {need} XP to Level {level + 1}</p>
        <div className="mt-6 grid grid-cols-5 gap-2.5" aria-hidden="true">
          {PALETTE.map((s, i) => (
            <div key={i} className={`arcade-press-sm grid aspect-square place-items-center rounded-xl font-mono text-sm font-bold ${CELL[s]}`}>
              {i + 1}
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-between font-mono text-sm font-bold">
          <span className="text-ok-ink">✓ {right}</span>
          <span className="text-bad-ink">✗ {wrong}</span>
          <span className="text-mute">{fresh ? "04:12 left" : `best ×${Math.max(1, Math.min(5, game.bestCombo))}`}</span>
        </div>
      </div>
      <div aria-hidden="true" className="absolute right-[4%] top-[-6px] rotate-6">
        <div className="arcade-float rounded-2xl bg-right px-3.5 py-2.5 font-extrabold text-white shadow-[0_5px_0_#7A1616]">+50 XP</div>
      </div>
      <div aria-hidden="true" className="absolute bottom-0 left-[2%] -rotate-[5deg]">
        <div className="arcade-float-slow rounded-2xl bg-[#1E5AA8] px-3.5 py-2.5 font-extrabold text-white shadow-[0_5px_0_#0F3570]">Combo ×3</div>
      </div>
    </div>
  );
}
