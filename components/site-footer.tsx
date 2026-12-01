import Link from "next/link";
import { BOOK_TITLE, TEAM } from "@/lib/subjects";
import { Wordmark } from "@/components/logo-mark";

/** "A · B · C & D." */
function contributorsLine(names: string[]) {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(" · ")} & ${names[names.length - 1]}.`;
}

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-right-tint bg-background">
      <div className="container grid gap-8 py-12 text-sm text-mute md:grid-cols-[1fr_2fr]">
        <div className="space-y-3">
          <Wordmark />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 pt-2">
            <Link href="/#try" className="hover:text-left-ink">Try an item</Link>
            <Link href="/#features" className="hover:text-left-ink">Features</Link>
            <Link href="/#subjects" className="hover:text-left-ink">Subjects</Link>
            <Link href="/study" className="hover:text-left-ink">Study desk</Link>
            <Link href="/weekly" className="hover:text-left-ink">Weekly test</Link>
            <Link href="/progress" className="hover:text-left-ink">Progress</Link>
            <Link href="/#team" className="hover:text-left-ink">Team</Link>
            <Link href="/install" className="hover:text-left-ink">Install app</Link>
          </nav>
        </div>
        <div className="space-y-3 leading-relaxed">
          <p>
            Audeo is the companion to the book <cite className="not-italic font-medium text-ink">{BOOK_TITLE}</cite>.
          </p>
          <p>Items are study aids and do not replace clinical judgement or prescribed texts.</p>
          <p>
            <span className="font-medium text-ink">Contributors:</span> {contributorsLine(TEAM)}
          </p>
          <p>© 2026 Audeo · Praxis Series. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
