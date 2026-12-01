"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { BookOpen, CalendarCheck, Home, LineChart, SlidersHorizontal, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAccount } from "./use-account";

const LINKS = [
  { href: "/study", label: "Home", icon: Home, tab: true },
  { href: "/learn", label: "Learn", icon: BookOpen, tab: true },
  { href: "/practice", label: "Practice", icon: SlidersHorizontal, tab: true },
  { href: "/mock", label: "Mock", icon: Timer, tab: true },
  { href: "/weekly", label: "Weekly", icon: CalendarCheck, tab: false },
  { href: "/progress", label: "Progress", icon: LineChart, tab: false },
] as const;

function isCurrent(pathname: string, href: string) {
  if (href === "/study") return pathname === "/study";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function StudyFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { ready, account } = useAccount();

  useEffect(() => {
    document.body.classList.add("has-tabbar");
    return () => document.body.classList.remove("has-tabbar");
  }, []);

  return (
    <div className="bg-background">
      <div className="border-b bg-card">
        <div className="container flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-mute">
            {account ? (
              <>
                Signed in as <span className="font-semibold text-ink">{account.name}</span>
                {account.stage ? <span className="hidden sm:inline"> · {account.stage}</span> : null}
              </>
            ) : (
              "Study desk"
            )}
          </p>
          <nav aria-label="Study desk" className="hidden flex-wrap gap-1 md:flex">
            {LINKS.map((link) => {
              const current = isCurrent(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-semibold",
                    current ? "bg-right-tint text-ink" : "text-mute hover:bg-muted hover:text-ink"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="container py-6 sm:py-8">
        {!ready ? (
          <p className="text-sm text-mute" role="status">Opening your study desk…</p>
        ) : !account ? (
          <Gate pathname={pathname} />
        ) : (
          children
        )}
      </div>

      <nav
        aria-label="Study desk"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-4">
          {LINKS.filter((link) => link.tab).map((link) => {
            const current = isCurrent(pathname, link.href);
            const Icon = link.icon;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold",
                    current ? "text-right-ink" : "text-mute"
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function Gate({ pathname }: { pathname: string }) {
  const next = `?next=${encodeURIComponent(pathname || "/study")}`;
  return (
    <div className="mx-auto max-w-lg rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Sign in to open the study desk</h1>
      <p className="mt-3 text-sm leading-relaxed text-mute">
        Your scores, mistakes and weekly sets are saved with your account on this device. Create a free account
        once, then log in on the same phone or computer.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild>
          <Link href={`/signup${next}`}>Create free account</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={`/login${next}`}>I already have an account</Link>
        </Button>
      </div>
    </div>
  );
}
