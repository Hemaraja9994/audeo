import { normalEmail, validateLogin, validateSignup, type FieldErrors, type SignupValues } from "@/lib/validate";

export type PublicAccount = {
  id: string;
  name: string;
  email: string;
  institution: string;
  stage: string;
  createdAt: string;
};

type StoredAccount = PublicAccount & { password: string };

export type Mode = "learn" | "practice" | "mock" | "weekly";

export type Attempt = {
  itemId: string;
  choice: number;
  correct: boolean;
  at: string;
  mode: Mode;
};

export type SessionRecord = {
  id: string;
  mode: Mode;
  title: string;
  at: string;
  correct: number;
  total: number;
  skipped: number;
};

export type Concern = { itemId: string; note: string; at: string };

export type Progress = {
  attempts: Attempt[];
  latest: Record<string, Attempt>;
  concerns: Concern[];
  days: string[];
  sessions: SessionRecord[];
};

const ACCOUNTS = "audeo.accounts.v1";
const SESSION = "audeo.session.v1";
const ITERATIONS = 120_000;
export const ACCOUNT_EVENT = "audeo-account";

export function emptyProgress(): Progress {
  return { attempts: [], latest: {}, concerns: [], days: [], sessions: [] };
}

export function dayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function emit() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(ACCOUNT_EVENT));
}

function readAccounts(): StoredAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ACCOUNTS);
    const parsed = raw ? (JSON.parse(raw) as StoredAccount[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]) {
  localStorage.setItem(ACCOUNTS, JSON.stringify(accounts));
  emit();
}

export function toPublic(account: StoredAccount): PublicAccount {
  const { password: _password, ...pub } = account;
  return pub;
}

export function currentAccount(): PublicAccount | null {
  if (typeof window === "undefined") return null;
  const id = localStorage.getItem(SESSION);
  if (!id) return null;
  const found = readAccounts().find((a) => a.id === id);
  return found ? toPublic(found) : null;
}

export function loadProgress(accountId: string): Progress {
  if (typeof window === "undefined") return emptyProgress();
  try {
    const raw = localStorage.getItem(progressKey(accountId));
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Progress;
    return {
      attempts: parsed.attempts ?? [],
      latest: parsed.latest ?? {},
      concerns: parsed.concerns ?? [],
      days: parsed.days ?? [],
      sessions: parsed.sessions ?? [],
    };
  } catch {
    return emptyProgress();
  }
}

function progressKey(id: string) {
  return `audeo.progress.v1.${id}`;
}

export function saveProgress(accountId: string, progress: Progress) {
  localStorage.setItem(progressKey(accountId), JSON.stringify(progress));
  emit();
}

function bytesToHex(bytes: Uint8Array) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function copyBuffer(bytes: Uint8Array) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

async function pbkdf2(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey("raw", copyBuffer(new TextEncoder().encode(password)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: copyBuffer(salt), iterations, hash: "SHA-256" },
    key,
    256
  );
  return new Uint8Array(bits);
}

async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, ITERATIONS);
  return `pbkdf2$${ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(hash)}`;
}

async function verifyPassword(password: string, stored: string) {
  const [scheme, iter, saltHex, hashHex] = stored.split("$");
  if (scheme !== "pbkdf2" || !iter || !saltHex || !hashHex) return false;
  const iterations = Number(iter);
  if (!Number.isFinite(iterations) || iterations < 1) return false;
  const hash = await pbkdf2(password, hexToBytes(saltHex), iterations);
  const expected = hexToBytes(hashHex);
  if (hash.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < hash.length; i++) diff |= hash[i] ^ expected[i];
  return diff === 0;
}

export async function createAccount(values: SignupValues): Promise<{ ok: true; account: PublicAccount } | { ok: false; errors: FieldErrors }> {
  const email = normalEmail(values.email);
  const taken = readAccounts().some((a) => a.email === email);
  const errors = validateSignup(values, taken);
  if (Object.keys(errors).length) return { ok: false, errors };

  const account: StoredAccount = {
    id: crypto.randomUUID(),
    name: values.name.trim(),
    email,
    institution: values.institution.trim(),
    stage: values.stage,
    createdAt: new Date().toISOString(),
    password: await hashPassword(values.password),
  };
  writeAccounts([...readAccounts(), account]);
  localStorage.setItem(SESSION, account.id);
  saveProgress(account.id, emptyProgress());
  return { ok: true, account: toPublic(account) };
}

export async function loginAccount(
  emailRaw: string,
  password: string
): Promise<{ ok: true; account: PublicAccount } | { ok: false; errors: FieldErrors }> {
  const errors = validateLogin(emailRaw, password);
  if (Object.keys(errors).length) return { ok: false, errors };

  const email = normalEmail(emailRaw);
  const found = readAccounts().find((a) => a.email === email);
  const stored = found?.password ?? `pbkdf2$${ITERATIONS}$${"00".repeat(16)}$${"00".repeat(32)}`;
  const match = await verifyPassword(password, stored);
  if (!found || !match) {
    return {
      ok: false,
      errors: {
        form: found
          ? "That password does not match the one saved on this device. Audeo cannot email a reset."
          : "No account with that email is saved on this device. Create one, or use the same phone or computer you signed up on.",
      },
    };
  }
  localStorage.setItem(SESSION, found.id);
  emit();
  return { ok: true, account: toPublic(found) };
}

export function logoutAccount() {
  localStorage.removeItem(SESSION);
  emit();
}

export function recordAttempts(accountId: string, attempts: Attempt[]) {
  if (!attempts.length) return loadProgress(accountId);
  const progress = loadProgress(accountId);
  const latest = { ...progress.latest };
  for (const attempt of attempts) latest[attempt.itemId] = attempt;
  const today = dayKey();
  const next: Progress = {
    ...progress,
    attempts: [...progress.attempts, ...attempts].slice(-2000),
    latest,
    days: progress.days.includes(today) ? progress.days : [...progress.days, today],
  };
  saveProgress(accountId, next);
  return next;
}

export function pushSession(accountId: string, session: SessionRecord) {
  const progress = loadProgress(accountId);
  const today = dayKey();
  const next: Progress = {
    ...progress,
    days: progress.days.includes(today) ? progress.days : [...progress.days, today],
    sessions: [session, ...progress.sessions].slice(0, 40),
  };
  saveProgress(accountId, next);
  return next;
}

export function saveConcern(accountId: string, itemId: string, note: string) {
  const progress = loadProgress(accountId);
  const concern: Concern = { itemId, note: note.trim(), at: new Date().toISOString() };
  const concerns = [concern, ...progress.concerns.filter((c) => c.itemId !== itemId)].slice(0, 100);
  const next = { ...progress, concerns };
  saveProgress(accountId, next);
  return next;
}
