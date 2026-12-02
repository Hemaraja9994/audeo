"use client";

import { Volume2, VolumeX } from "lucide-react";
import { BADGES, levelOf, setSound, useGame } from "@/lib/game";
import { cn } from "@/lib/utils";

/** Header chip: level, daily streak and a sound toggle. Hidden until the visitor answers an item. */
export function GameHud({ className }: { className?: string }) {
  const game = useGame();
  if (game.answered === 0) return null;
  const { level } = levelOf(game.xp);
  return (
    <div className={cn("flex items-center gap-1.5 font-mono text-xs font-bold", className)}>
      <span className="rounded-lg bg-white/10 px-2 py-1 text-header-ink" title={`${game.xp} XP`}>LV {level}</span>
      {game.streak > 0 && (
        <span className="rounded-lg bg-gold px-2 py-1 text-gold-ink" title="Days in a row with at least one answer">
          {game.streak}🔥
        </span>
      )}
      <button
        type="button"
        onClick={() => setSound(!game.sound)}
        aria-label={game.sound ? "Turn sound off" : "Turn sound on"}
        aria-pressed={game.sound}
        className="grid h-8 w-8 place-items-center rounded-lg text-header-mute hover:bg-white/10 hover:text-header-ink"
      >
        {game.sound ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}

/** Progress panel for the dashboard: XP bar, combo record and badges. */
export function GamePanel() {
  const game = useGame();
  const { level, into, need, pct } = levelOf(game.xp);
  const earned = new Set(game.badges);
  return (
    <section aria-labelledby="game-title" className="rounded-[26px] border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="game-title" className="text-xl font-extrabold tracking-tight">Level {level}</h2>
        <span className="rounded-lg bg-gold px-2.5 py-1 font-mono text-xs font-bold text-gold-ink">{game.streak}-DAY STREAK</span>
      </div>
      <div className="mt-3 h-3.5 overflow-hidden rounded-full bg-border">
        <div className="h-full rounded-full bg-gradient-to-r from-[#FFC629] to-[#FFDD75]" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1.5 font-mono text-xs text-mute">
        {into} / {need} XP to Level {level + 1} · best combo ×{Math.min(5, Math.max(1, game.bestCombo))} · {game.correct}/{game.answered} right
      </p>
      <h3 className="mt-5 font-mono text-xs font-bold tracking-[.12em] text-gold-text">BADGES</h3>
      <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5">
        {BADGES.map((b) => {
          const on = earned.has(b.id);
          return (
            <li key={b.id} className={cn("rounded-2xl border p-3", on ? "border-gold bg-brand-tint" : "opacity-60")}>
              <p className="text-sm font-extrabold">{on ? "★ " : "☆ "}{b.title}</p>
              <p className="mt-1 text-xs text-mute">{b.body}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-mute">XP, streaks and badges are kept on this device only.</p>
    </section>
  );
}
