import type { Metadata } from "next";
import { ReferenceView } from "@/components/reference-view";

export const metadata: Metadata = {
  title: "Clinic cards",
  description: "Short audiology reference cards: hearing-loss type, tympanograms, symbols, masking and Indian programme names.",
};

export default function ReferencePage() {
  return <ReferenceView />;
}
