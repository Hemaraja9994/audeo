export const PASSWORD_ITERATIONS = 8000;

function bytesToB64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  return btoa(binary);
}

function b64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export function randomToken(size = 32): string {
  const bytes = crypto.getRandomValues(new Uint8Array(size));
  return bytesToB64(bytes).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return bytesToB64(new Uint8Array(digest));
}

export async function hashSecret(
  secret: string,
  salt?: Uint8Array,
  iterations = PASSWORD_ITERATIONS
): Promise<{ hash: string; salt: string; iterations: number }> {
  const used = salt ?? crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: used, iterations, hash: "SHA-256" }, key, 256);
  return { hash: bytesToB64(new Uint8Array(bits)), salt: bytesToB64(used), iterations };
}

export function safeEqual(a: string, b: string): boolean {
  const left = new TextEncoder().encode(a);
  const right = new TextEncoder().encode(b);
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left[i]! ^ right[i]!;
  return diff === 0;
}

export async function verifySecret(secret: string, hash: string, salt: string, iterations: number): Promise<boolean> {
  const got = await hashSecret(secret, b64ToBytes(salt), iterations);
  return safeEqual(got.hash, hash);
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeRecoveryCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let raw = "";
  for (let i = 0; i < bytes.length; i++) raw += ALPHABET[bytes[i]! % ALPHABET.length];
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
}

/** Fixed salt used only so a missing account costs the same work as a real login. */
export const DUMMY_SALT = "AAAAAAAAAAAAAAAAAAAAAA==";
export const DUMMY_HASH = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
