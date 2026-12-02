"use client";

import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/client";
import { Card, Msg, input, when } from "./ui";

type U = { id: string; name: string; email: string; joined: string; role: "student" | "coordinator" | "admin"; answers: number; lastSeen: string | null };

export function UsersTab({ isAdmin, me }: { isAdmin: boolean; me: string }) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<U[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = () => api<{ items: U[] }>(`/api/admin/users?q=${encodeURIComponent(q)}`).then((d) => setItems(d.items)).catch(() => setItems([]));
  useEffect(() => {
    const t = window.setTimeout(load, 250);
    return () => window.clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  async function setRole(userId: string, role: string) {
    setError(null);
    try {
      await api("/api/admin/users/role", { method: "POST", body: JSON.stringify({ userId, role }) });
      void load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The role could not be changed.");
    }
  }

  return (
    <Card title="Users">
      <input className={input + " w-full max-w-md"} placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} />
      <Msg error={error} />
      {!isAdmin && <p className="mt-2 text-xs text-mute">Only an admin can change roles.</p>}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-[11px] uppercase tracking-wider text-mute"><tr><th className="py-2 text-start">Name</th><th className="text-start">Joined</th><th className="text-end">Answers</th><th className="text-start ps-3">Last active</th><th className="text-start">Role</th></tr></thead>
          <tbody>
            {items?.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="py-2">{u.name}<span className="block text-xs text-mute">{u.email}</span></td>
                <td className="text-xs text-mute">{when(u.joined)}</td>
                <td className="text-end tabular-nums">{u.answers}</td>
                <td className="ps-3 text-xs text-mute">{when(u.lastSeen)}</td>
                <td>
                  {isAdmin && u.id !== me ? (
                    <select className={input + " h-9"} value={u.role} onChange={(e) => void setRole(u.id, e.target.value)}>
                      <option value="student">Student</option>
                      <option value="coordinator">Coordinator</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span className="capitalize">{u.role}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
