"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Wordmark } from "@/components/logo-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/components/study/use-account";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string; section?: string; path?: string };

const NAV: NavItem[] = [
  { label: "Try an item", href: "/#try", section: "try" },
  { label: "Features", href: "/#features", section: "features" },
  { label: "Subjects", href: "/#subjects", section: "subjects" },
  { label: "Install app", href: "/install", path: "/install" },
];

function AccountActions({
  accountName,
  onLogout,
  stacked = false,
}: {
  accountName: string | null;
  onLogout: () => void;
  stacked?: boolean;
}) {
  if (accountName) {
    return (
      <div className={cn("flex items-center gap-2", stacked && "flex-col items-stretch")}>
        <Button asChild size="sm">
          <Link href="/study">Study desk</Link>
        </Button>
        <Button variant="ghost" size="sm" onClick={onLogout}>Log out</Button>
      </div>
    );
  }
  return (
    <div className={cn("flex items-center gap-2", stacked && "flex-col items-stretch")}>
      <Link href="/login" className="rounded-md px-1 py-2 text-sm font-medium text-mute hover:text-left-ink">Log in</Link>
      <Button asChild size="sm">
        <Link href="/signup">Create free account</Link>
      </Button>
    </div>
  );
}

/** Tracks which landing-page section is in view, for the red active underline. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) { setActive(null); return; }
    const ids = NAV.filter((n) => n.section).map((n) => n.section!);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const mid = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) current = el.id;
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
  const activeSection = useActiveSection(pathname === "/");
  const [open, setOpen] = useState(false);
  const { account, logout } = useAccount();
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (n: NavItem) => (n.path ? pathname === n.path : n.section === activeSection);

  const linkClass = (active: boolean) =>
    cn(
      "relative rounded-md px-1 py-2 text-sm font-medium transition-colors hover:text-left-ink",
      "after:absolute after:inset-x-1 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-right after:transition-opacity",
      active ? "text-ink after:opacity-100" : "text-mute after:opacity-0"
    );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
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

        <nav aria-label="Main" className="hidden items-center gap-5 lg:flex">
          {NAV.map((n) => {
            const active = isActive(n);
            return (
              <Link key={n.href} href={n.href} className={linkClass(active)} aria-current={active ? (n.path ? "page" : "location") : undefined}>
                {n.label}
              </Link>
            );
          })}
          <AccountActions accountName={account?.name ?? null} onLogout={logout} />
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-1 lg:hidden">
          {account ? (
            <Button asChild size="sm">
              <Link href="/study">Study</Link>
            </Button>
          ) : null}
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
        <nav id="mobile-nav" aria-label="Main" className="border-t bg-background lg:hidden">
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
                      "flex items-center border-l-2 px-3 py-3 text-base font-medium",
                      active ? "border-right text-ink" : "border-transparent text-mute hover:text-left-ink"
                    )}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
            <li className="px-3 py-3">
              <AccountActions accountName={account?.name ?? null} onLogout={logout} stacked />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
