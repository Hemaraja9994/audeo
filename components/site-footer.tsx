"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BOOK_TITLE, CONTRIBUTOR_GROUPS } from "@/lib/subjects";
import { BOOKS } from "@/lib/books";
import { Wordmark } from "@/components/logo-mark";

/** "A · B · C & D." */
function contributorsLine(names: string[]) {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(" · ")} & ${names[names.length - 1]}.`;
}

const APP = ["/dashboard", "/learn", "/practice", "/mock", "/weekly", "/account"];

export function SiteFooter() {
  const pathname = usePathname();
  if (APP.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
    return (
      <footer className="border-t py-4 print:hidden text-center text-xs text-mute md:py-6">
        <p className="pb-16 md:pb-0">Audeo · your scores are saved to your account</p>
      </footer>
    );
  }
  return (
    <footer className="border-t-4 border-gold bg-background print:hidden">
      <div className="container grid gap-8 py-12 text-sm text-mute md:grid-cols-[1fr_2fr]">
        <div className="space-y-3">
          <Wordmark />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 pt-2">
            <Link href="/#features" className="hover:text-left-ink">Features</Link>
            <a href="/reference-books/" className="hover:text-left-ink">Reference books</a>
            <Link href="/#subjects" className="hover:text-left-ink">Subjects</Link>
            <Link href="/#team" className="hover:text-left-ink">Team</Link>
            <Link href="/install" className="hover:text-left-ink">Install app</Link>
            <Link href="/reference" className="hover:text-left-ink">Clinic cards</Link>
            <Link href="/#book" className="hover:text-left-ink">Get the book</Link>
            <a href={BOOKS.aud.kindle} target="_blank" rel="noopener noreferrer" className="hover:text-left-ink">Kindle eBook</a>
            <a href={BOOKS.aud.paperback} target="_blank" rel="noopener noreferrer" className="hover:text-left-ink">Paperback</a>
            <a href="https://praxis-slp.vercel.app/" className="hover:text-left-ink">Praxis SLP</a>
          </nav>
        </div>
        <div className="space-y-3 leading-relaxed">
          <p>
            Audeo is the companion to the book <cite className="not-italic font-medium text-ink">{BOOK_TITLE}</cite>.
          </p>
          <p>Items are study aids and do not replace clinical judgement or prescribed texts.</p>
          {CONTRIBUTOR_GROUPS.map((group) => (
            <p key={group.title}>
              <span className="font-medium text-ink">{group.title}:</span> {contributorsLine([...group.names])}
            </p>
          ))}
          <p>© 2026 Audeo · Praxis Series. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
