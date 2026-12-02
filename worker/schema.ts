import type { Env } from "./env";

/**
 * Creates the coordinator-panel tables on first use, so nobody has to run a migration by hand.
 * Every statement is CREATE ... IF NOT EXISTS, matching migrations/0002_coordinator.sql.
 */
const STATEMENTS = [
  "CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS user_roles (user_id TEXT PRIMARY KEY, role TEXT NOT NULL, granted_at TEXT NOT NULL)",
  `CREATE TABLE IF NOT EXISTS scheduled_tests (id TEXT PRIMARY KEY, title TEXT NOT NULL, question_ids TEXT NOT NULL,
    opens_at TEXT NOT NULL, closes_at TEXT NOT NULL, minutes INTEGER NOT NULL, negative REAL NOT NULL DEFAULT 0,
    access_code TEXT, results_released INTEGER NOT NULL DEFAULT 0, created_by TEXT NOT NULL, created_at TEXT NOT NULL)`,
  "CREATE INDEX IF NOT EXISTS idx_tests_opens ON scheduled_tests(opens_at)",
  `CREATE TABLE IF NOT EXISTS question_overrides (id TEXT PRIMARY KEY, data TEXT, hidden INTEGER NOT NULL DEFAULT 0,
    updated_by TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS question_reports (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, question_id TEXT NOT NULL,
    reason TEXT NOT NULL, note TEXT, status TEXT NOT NULL DEFAULT 'open', created_at TEXT NOT NULL, resolved_by TEXT, resolved_at TEXT)`,
  "CREATE INDEX IF NOT EXISTS idx_reports_status ON question_reports(status, created_at)",
  "CREATE TABLE IF NOT EXISTS question_draws (user_id TEXT NOT NULL, day TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (user_id, day))",
  "CREATE INDEX IF NOT EXISTS idx_papers_kind ON papers(kind, submitted_at)",
];

let ready: Promise<void> | null = null;

export function ensureSchema(env: Env): Promise<void> {
  ready ??= env.DB.batch(STATEMENTS.map((sql) => env.DB.prepare(sql)))
    .then(() => undefined)
    .catch((err: unknown) => {
      ready = null; // try again on the next request
      throw err;
    });
  return ready;
}
