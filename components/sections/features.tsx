import Link from "next/link";
import { FEATURES } from "@/lib/subjects";

/** Arcade mode cards: yellow, light, red, blue — each with a chunky drop shadow. */
const LOOK = [
  { tag: "01 · LEARN", cls: "bg-[#FFC629] text-[#1E1424]", sh: "#B88A00" },
  { tag: "02 · PRACTICE", cls: "bg-[#F1ECF4] text-[#1E1424]", sh: "#8F8399" },
  { tag: "03 · MOCK", cls: "bg-[#C62828] text-white", sh: "#7A1616" },
  { tag: "04 · WEEKLY", cls: "bg-[#1E5AA8] text-white", sh: "#0F3570" },
];

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="mx-auto max-w-[1240px] px-4 pb-24 pt-16 sm:px-[clamp(16px,4vw,48px)]">
      <span id="modes" className="block" aria-hidden="true" />
      <h2 id="features-title" className="mb-7 text-[clamp(32px,4.5vw,52px)] font-extrabold tracking-[-.03em]">
        Four ways to prepare
      </h2>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-4">
        {FEATURES.map((feature, i) => {
          const look = LOOK[i % LOOK.length]!;
          return (
            <li key={feature.title} className="flex">
              <Link
                href={feature.href}
                className={`flex w-full flex-col gap-3 rounded-3xl p-6 transition-transform duration-150 hover:-translate-y-1 ${look.cls}`}
                style={{ boxShadow: `0 8px 0 ${look.sh}` }}
              >
                <span className="font-mono text-xs font-bold opacity-80">{look.tag}</span>
                <span className="text-[26px] font-extrabold leading-[1.05] tracking-[-.02em]">{feature.title}</span>
                <span className="text-[15px] leading-[1.45]">{feature.body}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
