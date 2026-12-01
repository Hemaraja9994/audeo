import type { Env } from "./env";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

const SESSION = "audeo_session";
export const SESSION_SECONDS = 60 * 60 * 24 * 14;

export function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  const out = new Headers(headers);
  out.set("content-type", "application/json; charset=utf-8");
  out.set("cache-control", "no-store");
  return new Response(JSON.stringify(data), { status, headers: out });
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > 100_000) throw new HttpError(413, "That request is too large.");
  if (!text) return {};
  try {
    const value = JSON.parse(text) as unknown;
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new HttpError(400, "We could not read that request.");
    }
    return value as Record<string, unknown>;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, "We could not read that request.");
  }
}

export function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function assertOrigin(request: Request): void {
  if (request.method === "GET" || request.method === "HEAD") return;
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) throw new HttpError(403, "Open Audeo in the browser and try again.");
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    throw new HttpError(403, "Open Audeo in the browser and try again.");
  }
  if (url.host !== host) throw new HttpError(403, "Open Audeo in the browser and try again.");
}

export function clientIp(request: Request): string {
  return request.headers.get("cf-connecting-ip") ?? "local";
}

export function sessionCookie(token: string, request: Request, maxAge: number): string {
  const secure = new URL(request.url).protocol === "https:";
  const parts = [`${SESSION}=${token}`, "HttpOnly", "Path=/", "SameSite=Lax", `Max-Age=${maxAge}`];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(request: Request): string {
  return sessionCookie("", request, 0);
}

export function readSessionToken(request: Request): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === SESSION) return rest.join("=") || null;
  }
  return null;
}

export async function rateLimit(env: Env, bucket: string, limit: number, windowSec: number): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare("SELECT count, window_start FROM rate_limits WHERE bucket = ?")
    .bind(bucket)
    .first<{ count: number; window_start: number }>();
  if (!row || now - row.window_start >= windowSec) {
    await env.DB.prepare(
      "INSERT INTO rate_limits (bucket, count, window_start) VALUES (?, 1, ?) ON CONFLICT(bucket) DO UPDATE SET count = 1, window_start = excluded.window_start"
    )
      .bind(bucket, now)
      .run();
    return;
  }
  if (row.count >= limit) {
    throw new HttpError(429, "Too many tries. Wait a few minutes and try again.");
  }
  await env.DB.prepare("UPDATE rate_limits SET count = count + 1 WHERE bucket = ?").bind(bucket).run();
}

export function isMissingTable(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return /no such table|D1_ERROR/i.test(message) && /no such table/i.test(message);
}
