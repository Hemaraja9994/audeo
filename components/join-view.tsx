"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, api } from "@/lib/client";

export function JoinView() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  return (
    <div className="container max-w-md py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">Join as coordinator</h1>
      <p className="mt-2 text-mute">Enter the coordinator code your admin shared with you. Coordinators can schedule tests, see results and edit the question bank.</p>
      <form
        className="mt-6 grid gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setPending(true);
          setError(null);
          try {
            await api("/api/join", { method: "POST", body: JSON.stringify({ code }) });
            window.location.href = "/admin";
          } catch (err) {
            setError(err instanceof ApiError ? err.message : "Could not join.");
          } finally {
            setPending(false);
          }
        }}
      >
        <label className="grid gap-1 text-sm font-semibold">
          Coordinator code
          <input value={code} onChange={(e) => setCode(e.target.value)} className="h-12 rounded-xl border bg-card px-3 text-base" autoComplete="off" required />
        </label>
        <button type="submit" disabled={pending} className="min-h-12 rounded-xl bg-brand font-semibold text-brand-ink disabled:opacity-50">Join</button>
        <button type="button" onClick={() => router.back()} className="text-sm text-mute underline">Cancel</button>
        {error && <p role="alert" className="text-sm text-bad-ink">{error}</p>}
      </form>
    </div>
  );
}
