export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  RESEND_API_KEY?: string;
  RESET_FROM?: string;
  /** Comma-separated emails that are always admins (set in Cloudflare → Worker → Settings → Variables). */
  ADMIN_EMAILS?: string;
}

export type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  password_salt: string;
  password_iters: number;
  recovery_hash: string;
  recovery_salt: string;
  recovery_iters: number;
  created_at: string;
};

export type PaperRow = {
  id: string;
  user_id: string;
  kind: string;
  question_ids: string;
  meta: string | null;
  answers_json: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  total: number | null;
  time_limit_sec: number | null;
  time_used_sec: number | null;
};
