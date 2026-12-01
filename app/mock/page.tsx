import type { Metadata } from "next";
import { MockView } from "@/components/mock-view";
import { RequireAuth } from "@/components/require-auth";

export const metadata: Metadata = { title: "Mock exam" };

export default function MockPage() {
  return (
    <RequireAuth>
      <MockView />
    </RequireAuth>
  );
}
