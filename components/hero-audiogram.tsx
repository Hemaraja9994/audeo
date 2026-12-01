/**
 * Decorative audiogram for the hero.
 * Frequency on the top axis (250 Hz–8 kHz, octave steps), dB HL increasing downward.
 * Shape: a typical bilateral sloping high-frequency sensorineural configuration.
 * Right ear = red O, Left ear = blue X (standard audiogram symbols).
 * Lines draw in once; prefers-reduced-motion shows them static (see globals.css).
 */
const FREQS = ["250", "500", "1k", "2k", "4k", "8k"];
const X0 = 58, DX = 56;        // first column x, column spacing
const Y0 = 40, DY = 2;         // y for −10 dB HL, px per dB
const x = (i: number) => X0 + i * DX;
const y = (db: number) => Y0 + (db + 10) * DY;

const RIGHT = [15, 15, 20, 35, 55, 65]; // dB HL
const LEFT = [10, 15, 25, 40, 60, 70];

function path(th: number[]) {
  return th.map((db, i) => `${i ? "L" : "M"}${x(i)} ${y(db)}`).join(" ");
}
function length(th: number[]) {
  let n = 0;
  for (let i = 1; i < th.length; i++) n += Math.hypot(x(i) - x(i - 1), y(th[i]) - y(th[i - 1]));
  return Math.ceil(n);
}

export function HeroAudiogram() {
  const dbLines = Array.from({ length: 13 }, (_, k) => -10 + k * 10); // −10 … 110
  return (
    <figure className="relative w-full">
      <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
        <svg
          viewBox="0 0 380 300"
          className="h-auto w-full"
          role="img"
          aria-label="Stylised audiogram: right-ear thresholds in red circles and left-ear thresholds in blue crosses, both sloping down toward the high frequencies."
        >
          {/* Axis titles */}
          <text x={X0 + (DX * 5) / 2} y="12" textAnchor="middle" className="fill-mute" fontSize="10" fontWeight="600">
            Frequency (Hz)
          </text>
          <text transform={`translate(12 ${y(50)}) rotate(-90)`} textAnchor="middle" className="fill-mute" fontSize="10" fontWeight="600">
            Hearing level (dB HL)
          </text>

          {/* Grid */}
          <g className="stroke-[rgb(var(--grid))]" strokeWidth="1">
            {FREQS.map((_, i) => (
              <line key={`v${i}`} x1={x(i)} x2={x(i)} y1={Y0} y2={y(110)} />
            ))}
            {dbLines.map((db) => (
              <line key={`h${db}`} x1={x(0)} x2={x(5)} y1={y(db)} y2={y(db)} strokeWidth={db === 0 ? 1.6 : 1} />
            ))}
          </g>

          {/* Normal-hearing band (≤ 25 dB HL) */}
          <rect x={x(0)} y={y(-10)} width={DX * 5} height={y(25) - y(-10)} className="fill-left-tint" opacity="0.55" />

          {/* Axis labels */}
          <g className="fill-mute" fontSize="9.5" fontWeight="500">
            {FREQS.map((f, i) => (
              <text key={f} x={x(i)} y={Y0 - 8} textAnchor="middle">{f}</text>
            ))}
            {dbLines.filter((d) => d % 20 === 0).map((db) => (
              <text key={db} x={x(0) - 8} y={y(db) + 3} textAnchor="end">{db}</text>
            ))}
          </g>

          {/* Left ear — blue X */}
          <path
            d={path(LEFT)}
            className="audeo-line audeo-line-left stroke-left-ink"
            style={{ ["--len" as string]: length(LEFT) }}
            fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
          />
          {LEFT.map((db, i) => (
            <path
              key={`lx${i}`}
              d={`M${x(i) - 5} ${y(db) - 5}l10 10M${x(i) + 5} ${y(db) - 5}l-10 10`}
              className="audeo-mark stroke-left-ink"
              style={{ animationDelay: `${0.5 + i * 0.12}s` }}
              strokeWidth="2.4" strokeLinecap="round"
            />
          ))}

          {/* Right ear — red O */}
          <path
            d={path(RIGHT)}
            className="audeo-line stroke-right-ink"
            style={{ ["--len" as string]: length(RIGHT) }}
            fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
          />
          {RIGHT.map((db, i) => (
            <circle
              key={`ro${i}`}
              cx={x(i)} cy={y(db)} r="5.5"
              className="audeo-mark fill-card stroke-right-ink"
              style={{ animationDelay: `${0.15 + i * 0.12}s` }}
              strokeWidth="2.4"
            />
          ))}
        </svg>
      </div>
      <figcaption className="mt-3 flex items-center justify-center gap-5 text-xs font-medium text-mute">
        <span className="inline-flex items-center gap-1.5">
          <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="none" className="stroke-right-ink" strokeWidth="2" /></svg>
          Right ear
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" className="stroke-left-ink" strokeWidth="2" strokeLinecap="round" /></svg>
          Left ear
        </span>
      </figcaption>
    </figure>
  );
}
