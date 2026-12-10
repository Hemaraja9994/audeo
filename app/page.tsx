import { Hero } from "@/components/sections/hero";
import { TryItem } from "@/components/try-item";
import { Features } from "@/components/sections/features";
import { Subjects } from "@/components/sections/subjects";
import { Quality } from "@/components/sections/quality";
import { Team } from "@/components/sections/team";
import { InstallBand } from "@/components/install-band";
import { BookSection } from "@/components/sections/book";

export default function HomePage() {
  return (
    <>
      <Hero />
      <BookSection />
      <Features />
      <Subjects />
      <TryItem />
      <Quality />
      <Team />
      <InstallBand />
    </>
  );
}
