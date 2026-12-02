import { requireUser } from "./auth";
import type { Env, UserRow } from "./env";
import { HttpError } from "./http";

export type Role = "student" | "coordinator" | "admin";

export async function roleOf(env: Env, user: Pick<UserRow, "id" | "email">): Promise<Role> {
  const admins = (env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (admins.includes(user.email.toLowerCase())) return "admin";
  const row = await env.DB.prepare("SELECT role FROM user_roles WHERE user_id = ?").bind(user.id).first<{ role: string }>();
  if (row?.role === "admin" || row?.role === "coordinator") return row.role;
  return "student";
}

/** Coordinators and admins may use the panel. Only admins manage roles and portal settings. */
export async function requireStaff(request: Request, env: Env, need: "coordinator" | "admin" = "coordinator") {
  const user = await requireUser(request, env);
  const role = await roleOf(env, user);
  const ok = need === "admin" ? role === "admin" : role !== "student";
  if (!ok) throw new HttpError(403, need === "admin" ? "Only an admin can do that." : "This page is for coordinators.");
  return { user, role };
}
