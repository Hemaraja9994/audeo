"use client";

import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/client";
import { Card, Field, Msg, btnPrimary, input } from "./ui";

type S = { dailyCap: number; mockCount: number; mockMinutes: number; mockNegative: number; announcement: string; coordinatorCode: string };

export function SettingsTab({ isAdmin }: { isAdmin: boolean }) {
  const [s, setS] = useState<S | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  useEffect(() => {
    api<{ settings: S }>("/api/admin/settings").then((d) => setS(d.settings)).catch(() => undefined);
  }, []);
  if (!s) return <p className="text-sm text-mute">Loading…</p>;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(null);
    try {
      const d = await api<{ settings: S }>("/api/admin/settings", { method: "POST", body: JSON.stringify(s) });
      setS(d.settings);
      setOk("Settings saved.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Settings could not be saved.");
    }
  }

  return (
    <Card title="Portal settings">
      {!isAdmin && <p className="mb-3 text-sm text-mute">Only an admin can change these.</p>}
      <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
        <fieldset disabled={!isAdmin} className="contents">
          <Field label="Daily question limit per student" hint="Protects the book's bank from bulk copying. 0 = no limit. Coordinators are not limited.">
            <input type="number" min={0} max={5000} className={input} value={s.dailyCap} onChange={(e) => setS({ ...s, dailyCap: Number(e.target.value) })} />
          </Field>
          <Field label="Full mock: number of items"><input type="number" min={10} max={200} className={input} value={s.mockCount} onChange={(e) => setS({ ...s, mockCount: Number(e.target.value) })} /></Field>
          <Field label="Full mock: minutes"><input type="number" min={5} max={300} className={input} value={s.mockMinutes} onChange={(e) => setS({ ...s, mockMinutes: Number(e.target.value) })} /></Field>
          <Field label="Full mock: negative marks per wrong answer">
            <select className={input} value={s.mockNegative} onChange={(e) => setS({ ...s, mockNegative: Number(e.target.value) })}>
              {[0, 0.25, 0.33, 0.5, 1].map((n) => <option key={n} value={n}>{n === 0 ? "None" : `−${n}`}</option>)}
            </select>
          </Field>
          <Field label="Coordinator code" hint="Share this with faculty. They open /join, enter it, and become coordinators. Leave empty to switch joining off.">
            <input className={input} value={s.coordinatorCode} onChange={(e) => setS({ ...s, coordinatorCode: e.target.value })} autoComplete="off" />
          </Field>
          <div className="md:col-span-2">
            <Field label="Dashboard announcement" hint="Shown at the top of every student's dashboard. Leave empty for none.">
              <textarea className={input + " h-auto py-2"} rows={2} maxLength={500} value={s.announcement} onChange={(e) => setS({ ...s, announcement: e.target.value })} />
            </Field>
          </div>
          <div><button type="submit" className={btnPrimary}>Save settings</button></div>
        </fieldset>
      </form>
      <Msg error={error} ok={ok} />
    </Card>
  );
}
