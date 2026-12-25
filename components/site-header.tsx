"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { studyBarVisible } from "@/components/app-nav";
import { BrandStrip } from "@/components/brand-strip";
import { Wordmark } from "@/components/logo-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { GameHud } from "@/components/game-hud";
import { Button } from "@/components/ui/button";
import { REFERENCE_BOOKS_URL } from "@/lib/reference-books";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string; section?: string; path?: string; plain?: boolean };

function navItems(loggedIn: boolean): NavItem[] {
  const items: NavItem[] = [
    { label: "Features", href: "/#features", section: "features" },
    // Static files outside the Next router, so a plain link.
    { label: "Reference books", href: REFERENCE_BOOKS_URL, plain: true },
    { label: "Topics", href: "/#topics", section: "topics" },
    { label: "Subjects", href: "/#subjects", section: "subjects" },
    { label: "Install app", href: "/install", path: "/install" },
    { label: "Get the book", href: "/#book", section: "book" },
  ];
  if (loggedIn) items.push({ label: "Dashboard", href: "/dashboard", path: "/dashboard" });
  return items;
}

/** Tracks which landing-page section is in view. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) { setActive(null); return; }
    const ids = navItems(false).filter((n) => n.section).map((n) => n.section!);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const mark = 96;
      let current: string | null = null;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= mark) current = el.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enabled]);
  return active;
}

const headerControl = "text-header-ink hover:bg-white/10 focus-visible:ring-gold focus-visible:ring-offset-header";

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const activeSection = useActiveSection(pathname === "/");
  const [open, setOpen] = useState(false);
  const loggedIn = Boolean(user);
  const NAV = navItems(loggedIn);
  const firstName = user?.name.split(" ")[0];
  const studyBar = studyBarVisible(pathname, loggedIn);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (n: NavItem) => (n.path ? pathname === n.path : n.section === activeSection);

  const pill = (active: boolean) =>
    active ? "bg-gold text-gold-ink shadow-sm" : "text-header-mute hover:bg-white/10 hover:text-header-ink";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-header text-header-ink print:hidden",
        !studyBar && "shadow-[0_10px_28px_-14px_rgba(15,23,42,0.65)]"
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-gold focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-gold-ink"
      >
        Skip to content
      </a>
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="rounded-lg">
          <Wordmark onDark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => {
            const active = isActive(n);
            const Item = n.plain ? "a" : Link;
            return (
              <Item key={n.href} href={n.href} className={cn("rounded-full px-3 py-1.5 text-sm font-semibold transition-colors", pill(active), n.plain && "hidden whitespace-nowrap xl:block")} aria-current={active ? (n.path ? "page" : "location") : undefined}>
                {n.label}
              </Item>
            );
          })}
          {firstName && (
            <Link href="/account" className={cn("max-w-[8rem] truncate rounded-full px-3 py-1.5 text-sm font-semibold transition-colors", pill(pathname === "/account"))}>
              {firstName}
            </Link>
          )}
          {!loggedIn && (
            <>
              <Link href="/login" className={cn("ml-1 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors", pill(pathname === "/login"))}>
                Log in
              </Link>
              <Link
                href="/signup"
                className="arcade-press-sm ml-1 inline-flex h-10 items-center rounded-xl bg-gold px-4 text-sm font-extrabold text-gold-ink [--sh:#B88A00]"
              >
                Sign up
              </Link>
            </>
          )}
          <GameHud className="ml-1" />
          <ThemeToggle className={headerControl} />
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          {!loggedIn && (
            <Link href="/signup" className="inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-gold px-3 text-sm font-semibold text-gold-ink">
              Sign up
            </Link>
          )}
          <ThemeToggle className={headerControl} />
          <Button
            variant="ghost"
            size="icon"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
            className={headerControl}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-white/10 bg-header md:hidden">
          <ul className="container flex flex-col gap-1 py-3">
            {NAV.map((n) => {
              const active = isActive(n);
              const Item = n.plain ? "a" : Link;
              return (
                <li key={n.href}>
                  <Item
                    href={n.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? (n.path ? "page" : "location") : undefined}
                    className={cn("flex items-center rounded-full px-4 py-3 text-base font-semibold transition-colors", pill(active))}
                  >
                    {n.label}
                  </Item>
                </li>
              );
            })}
            {firstName && (
              <li>
                <Link href="/account" onClick={() => setOpen(false)} className={cn("flex items-center rounded-full px-4 py-3 text-base font-semibold transition-colors", pill(pathname === "/account"))}>
                  {firstName}
                </Link>
              </li>
            )}
            {!loggedIn && (
              <li className="mt-2 grid gap-2">
                <Link href="/login" onClick={() => setOpen(false)} className={cn("flex items-center justify-center rounded-full px-4 py-3 text-base font-semibold transition-colors", pill(pathname === "/login"))}>
                  Log in
                </Link>
                <Link href="/signup" onClick={() => setOpen(false)} className="flex items-center justify-center rounded-full bg-gold px-4 py-3 text-base font-semibold text-gold-ink">
                  Sign up
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
      <BrandStrip className={studyBar ? "md:hidden" : undefined} />
    </header>
  );
}
