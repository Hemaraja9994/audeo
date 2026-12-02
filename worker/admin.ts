import { allQuestions, bank, isHidden, parse, questionById, refreshBank, type RawQuestion } from "./bank";
import { dayKey } from "../lib/study";
import { subjectByCode } from "../lib/subjects";
import { requireUser } from "./auth";
import type { Env } from "./env";
import { HttpError, json, str } from "./http";
import { requireStaff, roleOf } from "./roles";
import { getSettings, saveSettings } from "./settings";

/* ── For every signed-in student: mock settings, announcement, today's limit ── */
export async function portal(request: Request, env: Env): Promise<Response> {
  const user = await requireUser(request, env);
  const s = await getSettings(env);
  const row = await env.DB.prepare("SELECT count FROM question_draws WHERE user_id = ? AND day = ?").bind(user.id, dayKey(new Date())).first<{ count: number }>();
  const role = await roleOf(env, user);
  return json({
    announcement: s.announcement,
    mockCount: Math.min(s.mockCount, bank().length),
    mockMinutes: s.mockMinutes,
    mockNegative: s.mockNegative,
    dailyCap: role === "student" ? s.dailyCap : 0,
    usedToday: row?.count ?? 0,
    role,
  });
}

/* ── Join as coordinator with the code from Admin → Settings ── */
export async function join(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  const { coordinatorCode } = await getSettings(env);
  if (!coordinatorCode) throw new HttpError(400, "Coordinator joining is switched off. Ask an admin.");
  if (str(body.code).trim() !== coordinatorCode) throw new HttpError(403, "That coordinator code is not right.");
  if ((await roleOf(env, user)) === "student") {
    await env.DB.prepare("INSERT INTO user_roles (user_id, role, granted_at) VALUES (?, 'coordinator', ?) ON CONFLICT(user_id) DO UPDATE SET role = 'coordinator'")
      .bind(user.id, new Date().toISOString())
      .run();
  }
  return json({ role: await roleOf(env, user) });
}

export async function overview(request: Request, env: Env): Promise<Response> {
  await requireStaff(request, env);
  const today = new Date(Date.now() - 86400000).toISOString();
  const one = async (sql: string, ...args: unknown[]) => ((await env.DB.prepare(sql).bind(...args).first<{ n: number }>())?.n ?? 0);
  const [students, active, papers, reports, upcoming] = await Promise.all([
    one("SELECT COUNT(*) AS n FROM users"),
    one("SELECT COUNT(DISTINCT user_id) AS n FROM attempts WHERE created_at > ?", today),
    one("SELECT COUNT(*) AS n FROM papers WHERE submitted_at > ?", today),
    one("SELECT COUNT(*) AS n FROM question_reports WHERE status = 'open'"),
    one("SELECT COUNT(*) AS n FROM scheduled_tests WHERE closes_at > ?", new Date().toISOString()),
  ]);
  const all = allQuestions();
  return json({ students, active24h: active, papers24h: papers, openReports: reports, upcomingTests: upcoming, bankSize: bank().length, hidden: all.length - bank().length });
}

export async function getAdminSettings(request: Request, env: Env): Promise<Response> {
  await requireStaff(request, env);
  return json({ settings: await getSettings(env) });
}

export async function putAdminSettings(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  await requireStaff(request, env, "admin");
  return json({ settings: await saveSettings(env, body) });
}

/* ── Users and roles ── */
export async function listUsers(request: Request, env: Env): Promise<Response> {
  await requireStaff(request, env);
  const q = `%${(new URL(request.url).searchParams.get("q") ?? "").trim().toLowerCase()}%`;
  const rows = await env.DB.prepare(
    `SELECT u.id, u.name, u.email, u.created_at, r.role,
            (SELECT COUNT(*) FROM attempts a WHERE a.user_id = u.id) AS answers,
            (SELECT MAX(created_at) FROM attempts a WHERE a.user_id = u.id) AS last_seen
       FROM users u LEFT JOIN user_roles r ON r.user_id = u.id
      WHERE lower(u.name) LIKE ? OR lower(u.email) LIKE ?
      ORDER BY u.created_at DESC LIMIT 200`
  )
    .bind(q, q)
    .all<{ id: string; name: string; email: string; created_at: string; role: string | null; answers: number; last_seen: string | null }>();
  const items = await Promise.all(
    (rows.results ?? []).map(async (u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      joined: u.created_at,
      role: await roleOf(env, u),
      answers: u.answers,
      lastSeen: u.last_seen,
    }))
  );
  return json({ items });
}

export async function setRole(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const { user } = await requireStaff(request, env, "admin");
  const id = str(body.userId);
  const role = str(body.role);
  if (id === user.id) throw new HttpError(400, "You cannot change your own role.");
  if (role === "student") {
    await env.DB.prepare("DELETE FROM user_roles WHERE user_id = ?").bind(id).run();
  } else if (role === "coordinator" || role === "admin") {
    await env.DB.prepare("INSERT INTO user_roles (user_id, role, granted_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET role = excluded.role")
      .bind(id, role, new Date().toISOString())
      .run();
  } else {
    throw new HttpError(400, "Unknown role.");
  }
  return json({ ok: true });
}

/* ── Question bank ── */
export async function listQuestions(request: Request, env: Env): Promise<Response> {
  await requireStaff(request, env);
  const p = new URL(request.url).searchParams;
  const term = (p.get("q") ?? "").trim().toLowerCase();
  const code = p.get("code") ?? "";
  const status = p.get("status") ?? "";
  let list = allQuestions();
  if (code) list = list.filter((q) => q.code === code);
  if (status === "hidden") list = list.filter((q) => isHidden(q.id));
  if (term) list = list.filter((q) => q.id.toLowerCase().includes(term) || q.stem.toLowerCase().includes(term));
  list.sort((a, b) => a.id.localeCompare(b.id));
  const all = p.get("all") === "1";
  const page = Math.max(0, Number(p.get("page")) || 0);
  const slice = all ? list : list.slice(page * 25, page * 25 + 25);
  return json({ total: list.length, items: slice.map((q) => ({ ...q, hidden: isHidden(q.id) })) });
}

function validItem(input: unknown): RawQuestion {
  if (!input || typeof input !== "object") throw new HttpError(400, "That item could not be read.");
  const r = input as Record<string, unknown>;
  const item: RawQuestion = {
    id: str(r.id).trim(),
    code: str(r.code).trim(),
    chapter: Number(r.chapter),
    stem: str(r.stem).trim(),
    options: Array.isArray(r.options) ? r.options.map((o) => String(o ?? "").trim()) : [],
    answer: Number(r.answer),
    why: str(r.why).trim(),
    ref: str(r.ref).trim(),
    difficulty: str(r.difficulty).trim(),
    bloom: str(r.bloom).trim(),
    caseBased: r.caseBased === true,
  };
  if (!/^[A-Za-z0-9._-]{3,40}$/.test(item.id)) throw new HttpError(400, `Item id "${item.id}" is not valid.`);
  if (!subjectByCode(item.code)) throw new HttpError(400, `${item.id}: unknown subject code "${item.code}".`);
  if (!Number.isInteger(item.chapter) || item.chapter < 1) throw new HttpError(400, `${item.id}: chapter must be a number.`);
  if (!item.stem) throw new HttpError(400, `${item.id}: the question text is empty.`);
  try {
    parse(item, 0);
  } catch (err) {
    throw new HttpError(400, `${item.id}: ${err instanceof Error ? err.message.replace(/^Item 1 /, "") : "is not valid"}`);
  }
  return item;
}

export async function saveQuestion(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const { user } = await requireStaff(request, env);
  const item = validItem(body.item);
  await env.DB.prepare(
    `INSERT INTO question_overrides (id, data, hidden, updated_by, updated_at) VALUES (?, ?, 0, ?, ?)
     ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_by = excluded.updated_by, updated_at = excluded.updated_at`
  )
    .bind(item.id, JSON.stringify(item), user.id, new Date().toISOString())
    .run();
  await refreshBank(env, true);
  return json({ item: questionById(item.id) });
}

export async function hideQuestion(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const { user } = await requireStaff(request, env);
  const id = str(body.id);
  if (!questionById(id)) throw new HttpError(404, "That item could not be found.");
  await env.DB.prepare(
    `INSERT INTO question_overrides (id, data, hidden, updated_by, updated_at) VALUES (?, NULL, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET hidden = excluded.hidden, updated_by = excluded.updated_by, updated_at = excluded.updated_at`
  )
    .bind(id, body.hidden === true ? 1 : 0, user.id, new Date().toISOString())
    .run();
  await refreshBank(env, true);
  return json({ ok: true });
}

/** Excel upload, sent from the browser in batches of up to 60 items. Only changed or new items are stored. */
export async function importQuestions(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const { user } = await requireStaff(request, env);
  if (!Array.isArray(body.items) || body.items.length > 60) throw new HttpError(400, "Send 1 to 60 items at a time.");
  const now = new Date().toISOString();
  const errors: string[] = [];
  let changed = 0;
  let unchanged = 0;
  const statements = [];
  for (const raw of body.items) {
    let item: RawQuestion;
    try {
      item = validItem(raw);
    } catch (err) {
      errors.push(err instanceof Error ? err.message : "An item could not be read.");
      continue;
    }
    const current = questionById(item.id);
    if (current && JSON.stringify({ ...current }) === JSON.stringify(parse(item, 0))) {
      unchanged += 1;
      continue;
    }
    changed += 1;
    statements.push(
      env.DB.prepare(
        `INSERT INTO question_overrides (id, data, hidden, updated_by, updated_at) VALUES (?, ?, 0, ?, ?)
         ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_by = excluded.updated_by, updated_at = excluded.updated_at`
      ).bind(item.id, JSON.stringify(item), user.id, now)
    );
  }
  if (statements.length) await env.DB.batch(statements);
  await refreshBank(env, true);
  return json({ changed, unchanged, errors });
}

/* ── Items reported by students ── */
export async function listReports(request: Request, env: Env): Promise<Response> {
  await requireStaff(request, env);
  const status = new URL(request.url).searchParams.get("status") === "resolved" ? "resolved" : "open";
  const rows = await env.DB.prepare(
    `SELECT r.*, u.name AS student FROM question_reports r JOIN users u ON u.id = r.user_id
      WHERE r.status = ? ORDER BY r.created_at DESC LIMIT 200`
  )
    .bind(status)
    .all<{ id: string; question_id: string; reason: string; note: string | null; created_at: string; student: string }>();
  return json({
    items: (rows.results ?? []).map((r) => {
      const q = questionById(r.question_id);
      return {
        id: r.id,
        reason: r.reason,
        note: r.note,
        at: r.created_at,
        student: r.student,
        question: q ? { ...q, hidden: isHidden(q.id) } : null,
      };
    }),
  });
}

export async function resolveReport(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const { user } = await requireStaff(request, env);
  await env.DB.prepare("UPDATE question_reports SET status = ?, resolved_by = ?, resolved_at = ? WHERE id = ?")
    .bind(body.reopen === true ? "open" : "resolved", user.id, new Date().toISOString(), str(body.id))
    .run();
  return json({ ok: true });
}
