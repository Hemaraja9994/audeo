import type { Metadata } from "next";
import { AdminView } from "@/components/admin/admin-view";
import { RequireAuth } from "@/components/require-auth";

export const metadata: Metadata = { title: "Coordinator panel" };

export default function AdminPage() {
  return (
    <RequireAuth>
      <AdminView />
    </RequireAuth>
  );
}
