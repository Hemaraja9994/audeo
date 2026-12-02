import type { Metadata } from "next";
import { JoinView } from "@/components/join-view";
import { RequireAuth } from "@/components/require-auth";

export const metadata: Metadata = { title: "Join as coordinator" };

export default function JoinPage() {
  return (
    <RequireAuth>
      <JoinView />
    </RequireAuth>
  );
}
