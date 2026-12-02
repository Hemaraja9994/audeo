import type { Env } from "./env";

/** Portal settings that coordinators can change in Admin → Settings. */
export type Settings = {
  dailyCap: number; // questions a student can draw per day (protects the book bank); 0 = no limit
  mockCount: number; // items in a full mock exam
  mockMinutes: number; // time for a full mock exam
  mockNegative: number; // marks taken off per wrong answer (0, 0.25, 0.33, 0.5 …)
  announcement: string; // shown on every student's dashboard
  coordinatorCode: string; // share with /join to become a coordinator; empty = joining is off
};

export const DEFAULT_SETTINGS: Settings = {
  dailyCap: 400,
  mockCount: 100,
  mockMinutes: 120,
  mockNegative: 0,
  announcement: "",
  coordinatorCode: "",
};

let cache: { at: number; value: Settings } | null = null;

export async function getSettings(env: Env): Promise<Settings> {
  if (cache && Date.now() - cache.at < 30_000) return cache.value;
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'portal'").first<{ value: string }>();
  let value = DEFAULT_SETTINGS;
  if (row) {
    try {
      value = cleanSettings({ ...DEFAULT_SETTINGS, ...(JSON.parse(row.value) as Partial<Settings>) });
    } catch {
      value = DEFAULT_SETTINGS;
    }
  }
  cache = { at: Date.now(), value };
  return value;
}

function num(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

export function cleanSettings(input: Partial<Record<keyof Settings, unknown>>): Settings {
  return {
    dailyCap: Math.round(num(input.dailyCap, 0, 5000, DEFAULT_SETTINGS.dailyCap)),
    mockCount: Math.round(num(input.mockCount, 10, 200, DEFAULT_SETTINGS.mockCount)),
    mockMinutes: Math.round(num(input.mockMinutes, 5, 300, DEFAULT_SETTINGS.mockMinutes)),
    mockNegative: Math.round(num(input.mockNegative, 0, 1, 0) * 100) / 100,
    announcement: typeof input.announcement === "string" ? input.announcement.slice(0, 500) : "",
    coordinatorCode: typeof input.coordinatorCode === "string" ? input.coordinatorCode.trim().slice(0, 40) : "",
  };
}

export async function saveSettings(env: Env, input: Partial<Record<keyof Settings, unknown>>): Promise<Settings> {
  const value = cleanSettings({ ...(await getSettings(env)), ...input });
  await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('portal', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .bind(JSON.stringify(value))
    .run();
  cache = { at: Date.now(), value };
  return value;
}
