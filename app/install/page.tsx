import type { Metadata } from "next";
import { Monitor, Smartphone, Tablet, type LucideIcon } from "lucide-react";
import { InstallButton } from "@/components/install-button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Install app",
  description: "Add Audeo to your phone, tablet or computer home screen.",
  alternates: { canonical: "/install" },
  openGraph: {
    type: "website",
    siteName: "Audeo",
    url: "/install",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Praxis in Audiology — the online examination and self-paced learning portal for BASLP entrance and job-entry examinations." }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

const PLATFORMS: { icon: LucideIcon; title: string; browser: string; steps: string[] }[] = [
  {
    icon: Smartphone,
    title: "Android phone",
    browser: "Chrome",
    steps: [
      "Open this Audeo site in Chrome.",
      "Tap the ⋮ menu at the top right.",
      "Tap “Install app” (or “Add to Home screen”).",
      "Confirm with “Install”. Audeo appears with your other apps.",
    ],
  },
  {
    icon: Tablet,
    title: "iPhone or iPad",
    browser: "Safari",
    steps: [
      "Open this Audeo site in Safari.",
      "Tap the Share button (square with an upward arrow).",
      "Scroll down and tap “Add to Home Screen”.",
      "Tap “Add”. Open Audeo from your Home Screen.",
    ],
  },
  {
    icon: Monitor,
    title: "Laptop or desktop",
    browser: "Chrome or Edge",
    steps: [
      "Open this Audeo site in Chrome or Microsoft Edge.",
      "Click the install icon at the right end of the address bar.",
      "Click “Install”.",
      "Audeo opens in its own window and appears in your Start menu or Dock.",
    ],
  },
];

export default function InstallPage() {
  return (
    <div className="container py-14 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-gold-text">Install app</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Put Audeo on your home screen</h1>
        <p className="mt-4 text-base leading-relaxed text-mute">
          Audeo is a web app. Installing it gives you a home-screen icon and a full-screen window, with nothing to
          download from an app store. Pages you have already opened can open offline. Signing in and saving a score needs a connection.
        </p>
        <div className="mt-6">
          <InstallButton />
        </div>
      </div>

      <ol className="mt-12 grid gap-5 lg:grid-cols-3">
        {PLATFORMS.map((p, i) => {
          const red = i % 2 === 0;
          return (
            <li key={p.title} className="rounded-2xl border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className={cn("inline-flex h-11 w-11 items-center justify-center rounded-xl", red ? "bg-gold text-gold-ink" : "bg-brand-tint text-ink")}>
                  <p.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold leading-tight">{p.title}</h2>
                  <p className="text-sm text-mute">{p.browser}</p>
                </div>
              </div>
              <ol className="mt-5 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-ink marker:font-semibold marker:text-mute">
                {p.steps.map((s) => <li key={s}>{s}</li>)}
              </ol>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
