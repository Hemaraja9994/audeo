"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandStrip } from "@/components/brand-strip";
import { useAuth } from "@/components/auth-provider";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/dashboard", label: "Home" },
  { href: "/learn", label: "Learn" },
  { href: "/practice", label: "Practice" },
  { href: "/mock", label: "Mock" },
] as const;

function active(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function studyBarVisible(pathname: string, loggedIn: boolean): boolean {
  if (!loggedIn) return false;
  return TABS.some((tab) => active(pathname, tab.href)) || pathname === "/weekly" || pathname === "/account";
}

const tabClass = (on: boolean) =>
  cn(
    "rounded-full px-3 py-2 text-sm font-semibold transition-colors",
    on ? "bg-gold text-gold-ink shadow-sm" : "text-header-mute hover:bg-white/10 hover:text-header-ink"
  );

export function AppNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  if (!studyBarVisible(pathname, Boolean(user))) return null;

  return (
    <>
      <nav aria-label="Study" className="sticky top-16 z-30 hidden print:!hidden bg-header text-header-ink shadow-[0_10px_28px_-14px_rgba(15,23,42,0.65)] md:block">
        <div className="container flex gap-1 py-2">
          {TABS.map((tab) => {
            const on = active(pathname, tab.href);
            return (
              <Link key={tab.href} href={tab.href} aria-current={on ? "page" : undefined} className={tabClass(on)}>
                {tab.label}
              </Link>
            );
          })}
          <Link href="/weekly" aria-current={pathname === "/weekly" ? "page" : undefined} className={tabClass(pathname === "/weekly")}>
            Weekly
          </Link>
        </div>
        <BrandStrip />
      </nav>
      <nav
        aria-label="Study"
        className="fixed inset-x-0 bottom-0 z-30 print:hidden bg-header text-header-ink shadow-[0_-10px_28px_-14px_rgba(15,23,42,0.7)] md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <BrandStrip />
        <ul className="grid grid-cols-4">
          {TABS.map((tab) => {
            const on = active(pathname, tab.href);
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold",
                    on ? "text-header-ink" : "text-header-mute"
                  )}
                >
                  <span aria-hidden="true" className={cn("h-1 w-8 rounded-full", on ? "bg-gold" : "bg-transparent")} />
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
