import { cn } from "@/lib/utils";

/** Circular accuracy mark. SVG only, no chart library. */
export function ScoreRing({
  percent,
  label,
  size = 132,
  onDark = false,
}: {
  percent: number | null;
  label: string;
  size?: number;
  onDark?: boolean;
}) {
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const value = percent === null ? 0 : Math.max(0, Math.min(100, percent));
  const dash = (value / 100) * circ;
  return (
    <figure className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={percent === null ? `${label}: no attempts yet` : `${label}: ${value} percent`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" className={onDark ? "stroke-white/25" : "stroke-border"} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className={onDark ? "stroke-gold" : "stroke-ink"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <figcaption className="pointer-events-none absolute inset-0 grid place-content-center text-center">
        <span className={cn("block text-2xl font-extrabold tracking-tight", onDark ? "text-header-ink" : "text-ink")}>{percent === null ? "—" : `${value}%`}</span>
        <span className={cn("text-[11px] font-semibold uppercase tracking-wider", onDark ? "text-header-mute" : "text-mute")}>{label}</span>
      </figcaption>
    </figure>
  );
}

export function Meter({
  value,
  max,
  tone = "right",
}: {
  value: number;
  max: number;
  tone?: "right" | "left";
}) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <span className="block h-2 overflow-hidden rounded-full bg-muted">
      <span className={cn("block h-full rounded-full", tone === "left" ? "bg-ink" : "bg-gold-dark")} style={{ width: `${pct}%` }} />
    </span>
  );
}

/** Horizontal bars: attempted items and how many of those were correct. */
export function SubjectAttemptChart({
  rows,
}: {
  rows: { code: string; title: string; done: number; correct: number; total: number }[];
}) {
  const peak = Math.max(1, ...rows.map((row) => row.done));
  return (
    <div className="space-y-2.5">
      {rows.map((row) => (
        <div key={row.code} className="grid grid-cols-[3.2rem_1fr_3.2rem] items-center gap-2 text-xs">
          <span className="font-mono text-mute">{row.code}</span>
          <span className="relative h-3 overflow-hidden rounded-full bg-muted" title={`${row.title}: ${row.correct} correct of ${row.done} attempted`}>
            <span className="absolute inset-y-0 left-0 rounded-full bg-ink/20" style={{ width: `${(row.done / peak) * 100}%` }} />
            <span className="absolute inset-y-0 left-0 rounded-full bg-ink" style={{ width: `${(row.correct / peak) * 100}%` }} />
          </span>
          <span className="text-right font-mono text-mute">{row.done}</span>
        </div>
      ))}
    </div>
  );
}
