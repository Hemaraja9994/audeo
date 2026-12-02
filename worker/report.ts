import { QUESTIONS } from "./bank";
import { buildReport, parseScope } from "../lib/report";
import type { ReportAttempt, ReportTest } from "../lib/types";
import { requireUser } from "./auth";
import type { Env } from "./env";
import { json } from "./http";

type PaperLite = {
  id: string;
  kind: string;
  meta: string | null;
  started_at: string;
  submitted_at: string;
  score: number | null;
  total: number | null;
  time_used_sec: number | null;
  time_limit_sec: number | null;
};

function testLabel(row: PaperLite, mockNumber: number): string {
  if (row.kind === "weekly") {
    try {
      const meta = JSON.parse(row.meta || "{}") as { week?: string };
      if (meta.week) return `Weekly test ${meta.week}`;
    } catch {
      /* fall through */
    }
    return "Weekly test";
  }
  return `Mock exam ${mockNumber}`;
}

/** GET /api/report?from=YYYY-MM-DD&to=YYYY-MM-DD or ?test=<paperId>. Only the signed-in student's own data. */
export async function report(request: Request, env: Env): Promise<Response> {
  const user = await requireUser(request, env);
  const scope = parseScope(new URL(request.url).searchParams);

  const attemptRows = await env.DB.prepare(
    "SELECT question_id, correct, selected, created_at, paper_id FROM attempts WHERE user_id = ?"
  )
    .bind(user.id)
    .all<{ question_id: string; correct: number; selected: number; created_at: string; paper_id: string | null }>();
  const attempts: ReportAttempt[] = (attemptRows.results ?? []).map((row) => ({
    questionId: row.question_id,
    correct: row.correct === 1,
    selected: row.selected,
    at: row.created_at,
    paperId: row.paper_id,
  }));

  const paperRows = await env.DB.prepare(
    `SELECT id, kind, meta, started_at, submitted_at, score, total, time_used_sec, time_limit_sec
       FROM papers
      WHERE user_id = ? AND kind IN ('mock', 'weekly') AND submitted_at IS NOT NULL
      ORDER BY submitted_at ASC`
  )
    .bind(user.id)
    .all<PaperLite>();
  let mocks = 0;
  const tests: ReportTest[] = (paperRows.results ?? [])
    .map((row) => {
      if (row.kind === "mock") mocks += 1;
      return {
        id: row.id,
        kind: row.kind === "weekly" ? ("weekly" as const) : ("mock" as const),
        label: testLabel(row, mocks),
        startedAt: row.started_at,
        submittedAt: row.submitted_at,
        score: row.score ?? 0,
        total: row.total ?? 0,
        timeUsedSec: row.time_used_sec,
        timeLimitSec: row.time_limit_sec,
      };
    })
    .reverse();

  return json(
    buildReport({
      bank: QUESTIONS,
      student: { name: user.name, email: user.email, joined: user.created_at },
      scope,
      attempts,
      tests,
      now: new Date(),
    })
  );
}
