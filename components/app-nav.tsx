"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

export function AppNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const show = Boolean(user) && TABS.some((tab) => active(pathname, tab.href)) || pathname === "/weekly" || pathname === "/account";
  if (!user || !show) return null;

  return (
    <>
      <nav aria-label="Study" className="sticky top-16 z-30 hidden border-b bg-background/95 backdrop-blur md:block">
        <div className="container flex gap-1 py-2">
          {TABS.map((tab) => {
            const on = active(pathname, tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-semibold",
                  on ? "bg-ink text-background" : "text-mute hover:bg-left-tint hover:text-ink"
                )}
              >
                {tab.label}
              </Link>
            );
          })}
          <Link href="/weekly" className={cn("rounded-full px-3 py-2 text-sm font-semibold", pathname === "/weekly" ? "bg-left text-white" : "text-mute hover:bg-left-tint hover:text-ink")}>
            Weekly
          </Link>
        </div>
      </nav>
      <nav
        aria-label="Study"
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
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
                    on ? "text-right-ink" : "text-mute"
                  )}
                >
                  <span aria-hidden="true" className={cn("h-1 w-8 rounded-full", on ? "bg-right" : "bg-transparent")} />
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
