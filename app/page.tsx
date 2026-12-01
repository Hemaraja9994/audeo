import { Hero } from "@/components/sections/hero";
import { Stats } from "@/components/sections/stats";
import { TryItem } from "@/components/sections/try-item";
import { Features } from "@/components/sections/features";
import { Subjects } from "@/components/sections/subjects";
import { Quality } from "@/components/sections/quality";
import { Team } from "@/components/sections/team";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Stats />
      <TryItem />
      <Features />
      <Subjects />
      <Quality />
      <Team />
    </>
  );
}
