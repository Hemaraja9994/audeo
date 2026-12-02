import { changePassword, forgot, login, logout, me, recover, resetWithToken, rotateRecovery, signup } from "./auth";
import { QUESTIONS } from "./bank";
import type { Env } from "./env";
import { HttpError, assertOrigin, isMissingTable, json, readJson } from "./http";
import {
  answerPractice,
  finishPractice,
  getPaper,
  previewPractice,
  progress,
  saveMock,
  setFlag,
  startMock,
  startPractice,
  startWeekly,
  submitExam,
  weeklyStatus,
} from "./study";
import { report } from "./report";

async function route(request: Request, env: Env, url: URL): Promise<Response> {
  const { pathname } = url;
  const method = request.method;
  if (method === "GET" && pathname === "/api/health") {
    return json({ ok: true, bank: true, bankSize: QUESTIONS.length });
  }

  const body = method === "POST" ? await readJson(request) : {};
  if (method === "POST" && pathname === "/api/auth/signup") return signup(request, env, body);
  if (method === "POST" && pathname === "/api/auth/login") return login(request, env, body);
  if (method === "POST" && pathname === "/api/auth/logout") return logout(request, env);
  if (method === "GET" && pathname === "/api/auth/me") return me(request, env);
  if (method === "POST" && pathname === "/api/auth/recover") return recover(request, env, body);
  if (method === "POST" && pathname === "/api/auth/forgot") return forgot(request, env, body);
  if (method === "POST" && pathname === "/api/auth/reset") return resetWithToken(request, env, body);
  if (method === "POST" && pathname === "/api/auth/password") return changePassword(request, env, body);
  if (method === "POST" && pathname === "/api/auth/recovery") return rotateRecovery(request, env, body);

  if (method === "GET" && pathname === "/api/progress") return progress(request, env);
  if (method === "GET" && pathname === "/api/report") return report(request, env);
  if (method === "POST" && pathname === "/api/practice/preview") return previewPractice(request, env, body);
  if (method === "POST" && pathname === "/api/practice/start") return startPractice(request, env, body);
  if (method === "POST" && pathname === "/api/practice/answer") return answerPractice(request, env, body);
  if (method === "POST" && pathname === "/api/practice/finish") return finishPractice(request, env, body);
  if (method === "POST" && pathname === "/api/mock/start") return startMock(request, env, body);
  if (method === "POST" && pathname === "/api/mock/save") return saveMock(request, env, body);
  if (method === "POST" && pathname === "/api/mock/submit") return submitExam(request, env, body);
  if (method === "GET" && pathname === "/api/weekly") return weeklyStatus(request, env);
  if (method === "POST" && pathname === "/api/weekly/start") return startWeekly(request, env);
  if (method === "POST" && pathname === "/api/weekly/submit") return submitExam(request, env, body);
  if (method === "POST" && pathname === "/api/flags") return setFlag(request, env, body, true);
  if (method === "DELETE" && pathname === "/api/flags") return setFlag(request, env, await readJson(request), false);

  const paperMatch = pathname.match(/^\/api\/papers\/([0-9a-f-]{36})$/);
  if (method === "GET" && paperMatch?.[1]) return getPaper(request, env, paperMatch[1]);

  throw new HttpError(404, "That address is not part of Audeo.");
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }
    if (!env.DB) {
      return json({ error: "Accounts are not ready yet. The database still needs to be connected." }, 503);
    }
    try {
      assertOrigin(request);
      return await route(request, env, url);
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message }, err.status);
      if (isMissingTable(err)) {
        return json(
          { error: "Accounts are not ready yet. The database still needs to be created. Nothing was stored." },
          503
        );
      }
      console.error("api error");
      return json({ error: "Something went wrong. Please try again." }, 500);
    }
  },
};
