const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateName(name: string): string | null {
  const cleaned = name.trim().replace(/\s+/g, " ");
  if (cleaned.length < 2) return "Enter your full name.";
  if (cleaned.length > 80) return "That name is too long.";
  if (/[\u0000-\u001F]/.test(cleaned)) return "That name contains characters we cannot store.";
  return null;
}

export function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function validateEmail(email: string): string | null {
  const cleaned = normalizeEmail(email);
  if (!cleaned || cleaned.length > 254 || !EMAIL.test(cleaned)) return "Enter a valid email address.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Use at least 8 characters.";
  if (password.length > 200) return "That password is too long.";
  return null;
}

export function normalizeRecoveryCode(code: string): string {
  return code.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

/** Only same-site paths. Blocks open redirects. */
export function safeNext(next: string | null | undefined): string {
  if (!next) return "/dashboard";
  if (!next.startsWith("/")) return "/dashboard";
  if (next.startsWith("//") || next.startsWith("/\\")) return "/dashboard";
  if (next.includes("://") || next.startsWith("/api")) return "/dashboard";
  if (next.includes("\\") || next.includes("\n") || next.includes("\r")) return "/dashboard";
  return next;
}
