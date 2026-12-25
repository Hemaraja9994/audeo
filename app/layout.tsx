import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/lora";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth-provider";
import { BookWiseStrip } from "@/components/book-wise-strip";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AppNav } from "@/components/app-nav";
import { PwaRegister } from "@/components/pwa-register";
import { SITE_URL } from "@/lib/subjects";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Audeo · Praxis Series · BASLP Audiology", template: "%s · Audeo" },
  description:
    "2,000 MCQs for BASLP entrance and audiology/SLP job-entry exams, mapped to the RCI B.ASLP curriculum (2024-25).",
  applicationName: "Audeo",
  appleWebApp: { capable: true, title: "Audeo", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "Audeo · Praxis Series · BASLP Audiology",
    description: "2,000 MCQs for BASLP entrance and audiology/SLP job-entry exams, mapped to the RCI B.ASLP curriculum (2024-25).",
    type: "website",
    siteName: "Audeo",
    url: SITE_URL,
    images: [{
      url: "/og.png",
      width: 1200,
      height: 630,
      alt: "Praxis in Audiology — the online examination and self-paced learning portal for BASLP entrance and job-entry examinations.",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Audeo · Praxis Series · BASLP Audiology",
    description: "2,000 MCQs for BASLP entrance and audiology/SLP job-entry exams, mapped to the RCI B.ASLP curriculum (2024-25).",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1E1424" },
    { media: "(prefers-color-scheme: dark)", color: "#140D18" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body className="flex min-h-screen min-h-dvh flex-col">
        <ThemeProvider>
          <AuthProvider>
            <BookWiseStrip />
            <SiteHeader />
            <AppNav />
            <main id="main" className="flex-1">{children}</main>
            <SiteFooter />
            <PwaRegister />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
