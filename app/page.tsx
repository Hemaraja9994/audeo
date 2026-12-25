import type { Metadata } from "next";
import { Hero } from "@/components/sections/hero";
import { TryItem } from "@/components/try-item";
import { ReferenceBooks } from "@/components/sections/reference-books";
import { Features } from "@/components/sections/features";
import { Topics } from "@/components/sections/topics";
import { Subjects } from "@/components/sections/subjects";
import { Quality } from "@/components/sections/quality";
import { Team } from "@/components/sections/team";
import { InstallBand } from "@/components/install-band";
import { BookSection } from "@/components/sections/book";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Audeo",
    url: "/",
    images: [{
      url: "/og.png",
      width: 1200,
      height: 630,
      alt: "Praxis in Audiology — the online examination and self-paced learning portal for BASLP entrance and job-entry examinations.",
    }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <BookSection />
      <ReferenceBooks />
      <Features />
      <Topics />
      <Subjects />
      <TryItem />
      <Quality />
      <Team />
      <InstallBand />
    </>
  );
}
