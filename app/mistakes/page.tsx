import type { Metadata } from "next";
import { MistakesView } from "@/components/mistakes-view";
import { RequireAuth } from "@/components/require-auth";

export const metadata: Metadata = { title: "Revise my mistakes" };

export default function MistakesPage() {
  return (
    <RequireAuth>
      <MistakesView />
    </RequireAuth>
  );
}
