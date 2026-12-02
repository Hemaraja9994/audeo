import { cleanName, normalizeEmail, normalizeRecoveryCode, validateEmail, validateName, validatePassword } from "../lib/validate";
import { DUMMY_HASH, DUMMY_SALT, PASSWORD_ITERATIONS, hashSecret, makeRecoveryCode, randomToken, sha256, verifySecret } from "./crypto";
import type { Env, UserRow } from "./env";
import { HttpError, SESSION_SECONDS, clearSessionCookie, clientIp, json, rateLimit, readSessionToken, sessionCookie, str } from "./http";

const RESET_SECONDS = 60 * 30;

async function findUser(env: Env, email: string): Promise<UserRow | null> {
  return env.DB.prepare("SELECT * FROM users WHERE email = ?").bind(email).first<UserRow>();
}

export async function currentUser(request: Request, env: Env): Promise<UserRow | null> {
  const token = readSessionToken(request);
  if (!token) return null;
  const tokenHash = await sha256(token);
  const now = new Date().toISOString();
  const row = await env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`
  )
    .bind(tokenHash, now)
    .first<UserRow>();
  return row;
}

export async function requireUser(request: Request, env: Env): Promise<UserRow> {
  const user = await currentUser(request, env);
  if (!user) throw new HttpError(401, "Please log in to continue.");
  return user;
}

async function startSession(env: Env, request: Request, userId: string): Promise<string> {
  const token = randomToken();
  const tokenHash = await sha256(token);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_SECONDS * 1000).toISOString();
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .bind(tokenHash, userId, expires, now.toISOString())
    .run();
  return sessionCookie(token, request, SESSION_SECONDS);
}

function publicUser(user: UserRow) {
  return { id: user.id, name: user.name, email: user.email };
}

export async function signup(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  await rateLimit(env, `signup:${clientIp(request)}`, 8, 60 * 60);
  const nameError = validateName(str(body.name));
  if (nameError) throw new HttpError(400, nameError);
  const emailError = validateEmail(str(body.email));
  if (emailError) throw new HttpError(400, emailError);
  const passwordError = validatePassword(str(body.password));
  if (passwordError) throw new HttpError(400, passwordError);

  const email = normalizeEmail(str(body.email));
  const existing = await findUser(env, email);
  if (existing) throw new HttpError(409, "That email is already registered. Log in instead.");

  const password = await hashSecret(str(body.password));
  const recoveryCode = makeRecoveryCode();
  const recovery = await hashSecret(normalizeRecoveryCode(recoveryCode));
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO users (
      id, name, email, password_hash, password_salt, password_iters,
      recovery_hash, recovery_salt, recovery_iters, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      cleanName(str(body.name)),
      email,
      password.hash,
      password.salt,
      password.iterations,
      recovery.hash,
      recovery.salt,
      recovery.iterations,
      now
    )
    .run();

  const cookie = await startSession(env, request, id);
  const user = await findUser(env, email);
  if (!user) throw new HttpError(500, "The account was created, but we could not sign you in. Try logging in.");
  const { roleOf } = await import("./roles");
  return json(
    {
      user: { ...publicUser(user), role: await roleOf(env, user) },
      recoveryCode,
      message: "Account created. Save the recovery code. It is shown only this once.",
    },
    201,
    { "set-cookie": cookie }
  );
}

export async function login(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  await rateLimit(env, `login:${clientIp(request)}`, 10, 60 * 15);
  const email = normalizeEmail(str(body.email));
  const password = str(body.password);
  if (!email || !password || password.length > 200) {
    throw new HttpError(400, "Enter the email and password for your account.");
  }
  const user = await findUser(env, email);
  const ok = await verifySecret(
    password,
    user?.password_hash ?? DUMMY_HASH,
    user?.password_salt ?? DUMMY_SALT,
    user?.password_iters ?? PASSWORD_ITERATIONS
  );
  if (!user || !ok) throw new HttpError(401, "Email or password is incorrect.");
  const cookie = await startSession(env, request, user.id);
  const { roleOf } = await import("./roles");
  return json({ user: { ...publicUser(user), role: await roleOf(env, user) } }, 200, { "set-cookie": cookie });
}

export async function logout(request: Request, env: Env): Promise<Response> {
  const token = readSessionToken(request);
  if (token) {
    const tokenHash = await sha256(token);
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
  }
  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie(request) });
}

export async function me(request: Request, env: Env): Promise<Response> {
  const user = await currentUser(request, env);
  if (!user) return json({ user: null });
  const { roleOf } = await import("./roles");
  return json({ user: { ...publicUser(user), role: await roleOf(env, user) } });
}

export async function recover(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  await rateLimit(env, `recover:${clientIp(request)}`, 8, 60 * 15);
  const email = normalizeEmail(str(body.email));
  const code = normalizeRecoveryCode(str(body.recoveryCode));
  const passwordError = validatePassword(str(body.password));
  if (validateEmail(email) || code.length < 8 || passwordError) {
    throw new HttpError(400, passwordError ?? "Enter the email, the recovery code, and a new password of at least 8 characters.");
  }
  const user = await findUser(env, email);
  const match = user
    ? await verifySecret(code, user.recovery_hash, user.recovery_salt, user.recovery_iters)
    : false;
  if (!user || !match) {
    throw new HttpError(400, "That recovery code does not match this email. Check the code you saved when you created the account.");
  }
  const next = await hashSecret(str(body.password));
  await env.DB.prepare("UPDATE users SET password_hash = ?, password_salt = ?, password_iters = ? WHERE id = ?")
    .bind(next.hash, next.salt, next.iterations, user.id)
    .run();
  await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id).run();
  const cookie = await startSession(env, request, user.id);
  return json({ user: publicUser(user), message: "Password updated. You are now logged in." }, 200, { "set-cookie": cookie });
}

export async function forgot(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  await rateLimit(env, `forgot:${clientIp(request)}`, 5, 60 * 15);
  const email = normalizeEmail(str(body.email));
  const generic = {
    ok: true,
    message:
      "If that email has an account, you can reset it with the recovery code from signup. If email reset has been switched on, a link is on its way as well.",
  };
  if (validateEmail(email)) return json(generic);
  const user = await findUser(env, email);
  if (!user || !env.RESEND_API_KEY || !env.RESET_FROM) return json(generic);

  const token = randomToken();
  const tokenHash = await sha256(token);
  const now = new Date();
  const expires = new Date(now.getTime() + RESET_SECONDS * 1000).toISOString();
  await env.DB.prepare("INSERT INTO password_resets (token_hash, user_id, expires_at, used_at) VALUES (?, ?, ?, NULL)")
    .bind(tokenHash, user.id, expires)
    .run();
  const link = `${new URL(request.url).origin}/reset?token=${encodeURIComponent(token)}`;
  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: env.RESET_FROM,
      to: user.email,
      subject: "Reset your Audeo password",
      text: `Choose a new Audeo password within 30 minutes:\n\n${link}\n\nIf you did not ask for this, ignore the email. Your password will stay the same.`,
    }),
  });
  if (!sent.ok) await sent.body?.cancel();
  return json(generic);
}

export async function resetWithToken(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  await rateLimit(env, `reset:${clientIp(request)}`, 8, 60 * 15);
  const token = str(body.token);
  const passwordError = validatePassword(str(body.password));
  if (!token || passwordError) throw new HttpError(400, passwordError ?? "This reset link is incomplete.");
  const tokenHash = await sha256(token);
  const now = new Date().toISOString();
  const row = await env.DB.prepare(
    "SELECT token_hash, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ?"
  )
    .bind(tokenHash)
    .first<{ token_hash: string; user_id: string; expires_at: string; used_at: string | null }>();
  if (!row || row.used_at || row.expires_at <= now) {
    throw new HttpError(400, "This reset link has expired. Request a new one, or use your recovery code.");
  }
  const next = await hashSecret(str(body.password));
  await env.DB.prepare("UPDATE users SET password_hash = ?, password_salt = ?, password_iters = ? WHERE id = ?")
    .bind(next.hash, next.salt, next.iterations, row.user_id)
    .run();
  await env.DB.prepare("UPDATE password_resets SET used_at = ? WHERE token_hash = ?").bind(now, tokenHash).run();
  await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(row.user_id).run();
  const cookie = await startSession(env, request, row.user_id);
  const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(row.user_id).first<UserRow>();
  if (!user) throw new HttpError(400, "That account could not be found.");
  return json({ user: publicUser(user), message: "Password updated. You are now logged in." }, 200, { "set-cookie": cookie });
}

export async function changePassword(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  await rateLimit(env, `password:${user.id}`, 8, 60 * 15);
  const current = str(body.current);
  const passwordError = validatePassword(str(body.password));
  if (!current || passwordError) throw new HttpError(400, passwordError ?? "Enter your current password and a new one.");
  const ok = await verifySecret(current, user.password_hash, user.password_salt, user.password_iters);
  if (!ok) throw new HttpError(400, "The current password is incorrect.");
  const next = await hashSecret(str(body.password));
  await env.DB.prepare("UPDATE users SET password_hash = ?, password_salt = ?, password_iters = ? WHERE id = ?")
    .bind(next.hash, next.salt, next.iterations, user.id)
    .run();
  return json({ ok: true, message: "Password updated." });
}

export async function rotateRecovery(request: Request, env: Env, body: Record<string, unknown>): Promise<Response> {
  const user = await requireUser(request, env);
  await rateLimit(env, `recovery:${user.id}`, 5, 60 * 15);
  const ok = await verifySecret(str(body.current), user.password_hash, user.password_salt, user.password_iters);
  if (!ok) throw new HttpError(400, "The current password is incorrect.");
  const recoveryCode = makeRecoveryCode();
  const recovery = await hashSecret(normalizeRecoveryCode(recoveryCode));
  await env.DB.prepare("UPDATE users SET recovery_hash = ?, recovery_salt = ?, recovery_iters = ? WHERE id = ?")
    .bind(recovery.hash, recovery.salt, recovery.iterations, user.id)
    .run();
  return json({ recoveryCode, message: "New recovery code created. The old code no longer works. Save this one now." });
}
