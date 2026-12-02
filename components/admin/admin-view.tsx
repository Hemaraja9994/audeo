"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { api } from "@/lib/client";
import { cn } from "@/lib/utils";
import { QuestionsTab } from "./questions-tab";
import { ReportsTab } from "./reports-tab";
import { SettingsTab } from "./settings-tab";
import { TestsTab } from "./tests-tab";
import { UsersTab } from "./users-tab";
import { Card } from "./ui";

const TABS = [
  ["overview", "Overview"],
  ["tests", "Scheduled tests"],
  ["questions", "Question bank"],
  ["reports", "Reported items"],
  ["users", "Users"],
  ["settings", "Settings"],
] as const;
type Tab = (typeof TABS)[number][0];

type Overview = { students: number; active24h: number; papers24h: number; openReports: number; upcomingTests: number; bankSize: number; hidden: number };

export function AdminView() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");
  const [ov, setOv] = useState<Overview | null>(null);
  const role = user?.role ?? "student";

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab") as Tab | null;
    if (t && TABS.some(([k]) => k === t)) setTab(t);
  }, []);
  useEffect(() => {
    if (role !== "student" && tab === "overview") api<Overview>("/api/admin/overview").then(setOv).catch(() => undefined);
  }, [role, tab]);

  if (role === "student") {
    return (
      <div className="container max-w-lg py-12">
        <h1 className="text-3xl font-extrabold">Coordinator panel</h1>
        <p className="mt-2 text-mute">This page is for coordinators and admins. If your admin gave you a coordinator code, <Link href="/join" className="font-semibold text-left-ink underline">join here</Link>.</p>
      </div>
    );
  }

  const go = (k: Tab) => {
    setTab(k);
    window.history.replaceState(null, "", k === "overview" ? "/admin" : `/admin?tab=${k}`);
  };

  return (
    <div className="container py-8 pb-24">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-gold-text">{role === "admin" ? "Admin" : "Coordinator"}</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight">Coordinator panel</h1>
      <nav className="mt-5 flex flex-wrap gap-2" aria-label="Panel sections">
        {TABS.map(([k, label]) => (
          <button key={k} type="button" onClick={() => go(k)} aria-current={tab === k ? "page" : undefined} className={cn("rounded-full border px-4 py-2 text-sm font-semibold", tab === k ? "border-brand bg-brand text-brand-ink" : "bg-card")}>
            {label}
            {k === "reports" && ov?.openReports ? <span className="ml-1.5 rounded-full bg-bad-solid px-1.5 text-[11px] text-white">{ov.openReports}</span> : null}
          </button>
        ))}
      </nav>
      <div className="mt-6">
        {tab === "overview" && (
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                ["Registered users", ov?.students],
                ["Active in last 24 h", ov?.active24h],
                ["Papers submitted, 24 h", ov?.papers24h],
                ["Open item reports", ov?.openReports],
                ["Upcoming / open tests", ov?.upcomingTests],
                ["Items live in bank", ov?.bankSize],
                ["Hidden items", ov?.hidden],
              ].map(([k, v]) => (
                <div key={k as string} className="rounded-2xl border bg-card p-4">
                  <p className="text-3xl font-extrabold">{v ?? "…"}</p>
                  <p className="text-sm text-mute">{k}</p>
                </div>
              ))}
            </div>
            <Card title="Quick start">
              <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
                <li><b>Scheduled tests:</b> set a title, the window, length and number of items. Share the access code in class. After the window closes, release results and download the ranked list and item analysis.</li>
                <li><b>Question bank:</b> search an item to fix its key or explanation, hide a faulty item, or upload the master Excel to update many items at once.</li>
                <li><b>Reported items:</b> students flag items they think are wrong. Fix or hide the item, then mark the report resolved.</li>
                <li><b>Settings</b> (admin): daily question limit, mock length and negative marking, dashboard announcement, and the coordinator code for <code>/join</code>.</li>
              </ol>
            </Card>
          </div>
        )}
        {tab === "tests" && <TestsTab />}
        {tab === "questions" && <QuestionsTab />}
        {tab === "reports" && <ReportsTab />}
        {tab === "users" && <UsersTab isAdmin={role === "admin"} me={user?.id ?? ""} />}
        {tab === "settings" && <SettingsTab isAdmin={role === "admin"} />}
      </div>
    </div>
  );
}
