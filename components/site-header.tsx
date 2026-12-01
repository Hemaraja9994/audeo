"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Wordmark } from "@/components/logo-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string; section?: string; path?: string };

function navItems(loggedIn: boolean): NavItem[] {
  return [
    { label: "Features", href: "/#features", section: "features" },
    { label: "Subjects", href: "/#subjects", section: "subjects" },
    { label: "Install app", href: "/install", path: "/install" },
    loggedIn
      ? { label: "Dashboard", href: "/dashboard", path: "/dashboard" }
      : { label: "Log in", href: "/login", path: "/login" },
  ];
}

/** Tracks which landing-page section is in view, for the red active underline. */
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

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const activeSection = useActiveSection(pathname === "/");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const NAV = navItems(Boolean(user));
  const firstName = user?.name.split(" ")[0];
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (n: NavItem) => (n.path ? pathname === n.path : n.section === activeSection);

  const linkClass = (active: boolean) =>
    cn(
      "rounded-full px-3 py-1.5 text-sm font-semibold transition-colors",
      active ? "bg-right text-white shadow-sm" : "text-mute hover:bg-left-tint hover:text-left-ink"
    );

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b backdrop-blur-md transition-[box-shadow,background-color,border-color] duration-200",
        scrolled || open
          ? "border-border bg-background/95 shadow-[0_10px_28px_-18px_rgba(15,23,42,0.55)] dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.75)]"
          : "border-transparent bg-background/80"
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-right focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="rounded-lg">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
          {NAV.map((n) => {
            const active = isActive(n);
            return (
              <Link key={n.href} href={n.href} className={linkClass(active)} aria-current={active ? (n.path ? "page" : "location") : undefined}>
                {n.label}
              </Link>
            );
          })}
          {firstName && (
            <Link href="/account" className={cn(linkClass(pathname === "/account"), "max-w-[8rem] truncate")}>
              {firstName}
            </Link>
          )}
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t bg-background md:hidden">
          <ul className="container flex flex-col py-2">
            {NAV.map((n) => {
              const active = isActive(n);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? (n.path ? "page" : "location") : undefined}
                    className={cn(
                      "flex items-center rounded-xl px-3 py-3 text-base font-semibold",
                      active ? "bg-right text-white" : "text-mute hover:bg-left-tint hover:text-left-ink"
                    )}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
            {firstName && (
              <li>
                <Link href="/account" onClick={() => setOpen(false)} className={cn("flex items-center rounded-xl px-3 py-3 text-base font-semibold", pathname === "/account" ? "bg-right text-white" : "text-mute hover:bg-left-tint hover:text-left-ink")}>
                  {firstName}
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
