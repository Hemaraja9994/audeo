import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { QUESTIONS } from "../lib/bank";
import { CHAPTERS, SUBJECTS } from "../lib/subjects";
import { balancedPaper, latestAttempts, matchingQuestions, streakFromDays, weekKey, weeklyQuestionIds } from "../lib/study";
import { normalizeRecoveryCode, safeNext, validateEmail, validateName, validatePassword } from "../lib/validate";

describe("question bank", () => {
  it("covers every chapter once and keeps answers inside the four options", () => {
    const ids = new Set<string>();
    for (const question of QUESTIONS) {
      assert.equal(ids.has(question.id), false, question.id);
      ids.add(question.id);
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options).size, 4, question.id);
      assert.ok(question.answer >= 0 && question.answer <= 3);
      assert.ok(question.why.length > 20, question.id);
      assert.ok(question.ref.length > 8, question.id);
      const subject = SUBJECTS.find((item) => item.code === question.code);
      assert.ok(subject, question.code);
      assert.ok(question.chapter >= 1 && question.chapter <= subject.chapters);
    }
    for (const subject of SUBJECTS) {
      const titles = CHAPTERS[subject.code];
      assert.equal(titles?.length, subject.chapters, subject.code);
      for (let chapter = 1; chapter <= subject.chapters; chapter += 1) {
        assert.ok(QUESTIONS.some((question) => question.code === subject.code && question.chapter === chapter), `${subject.code} ${chapter}`);
      }
    }
  });

  it("keeps a spread of difficulty and case-based clinical items", () => {
    const counts = { Easy: 0, Moderate: 0, Difficult: 0 };
    for (const question of QUESTIONS) counts[question.difficulty] += 1;
    assert.ok(counts.Easy >= 10);
    assert.ok(counts.Moderate >= 10);
    assert.ok(counts.Difficult >= 8);
    const clinical = new Set(["B2.2", "B2.4", "B4.2", "B4.3", "B5.3", "B5.4", "B6.3", "B6.4"]);
    const pool = QUESTIONS.filter((question) => clinical.has(question.code));
    const cases = pool.filter((question) => question.caseBased).length;
    assert.ok(cases / pool.length >= 0.25);
  });
});

describe("study rules", () => {
  it("filters unseen and past mistakes from the latest attempt only", () => {
    const attempts = latestAttempts([
      { questionId: "b12-c1", correct: false, at: "2026-01-01T00:00:00.000Z" },
      { questionId: "b12-c1", correct: true, at: "2026-02-01T00:00:00.000Z" },
      { questionId: "b12-c2", correct: false, at: "2026-02-02T00:00:00.000Z" },
    ]);
    const unseen = matchingQuestions(QUESTIONS, {
      subjects: ["B1.2"],
      difficulties: [],
      blooms: [],
      caseBasedOnly: false,
      unseenOnly: true,
      mistakesOnly: false,
      size: 10,
    }, attempts);
    assert.equal(unseen.some((question) => question.id === "b12-c1"), false);
    const mistakes = matchingQuestions(QUESTIONS, {
      subjects: [],
      difficulties: [],
      blooms: [],
      caseBasedOnly: false,
      unseenOnly: false,
      mistakesOnly: true,
      size: 10,
    }, attempts);
    assert.deepEqual(mistakes.map((question) => question.id), ["b12-c2"]);
  });

  it("builds the same weekly paper for the same week", () => {
    assert.deepEqual(weeklyQuestionIds(QUESTIONS, "2026-W49"), weeklyQuestionIds(QUESTIONS, "2026-W49"));
    assert.notDeepEqual(weeklyQuestionIds(QUESTIONS, "2026-W49"), weeklyQuestionIds(QUESTIONS, "2026-W50"));
    const paper = balancedPaper(QUESTIONS, "seed", 14);
    assert.equal(new Set(paper.map((question) => question.code)).size, 14);
  });

  it("counts a streak through yesterday and breaks after a gap", () => {
    assert.equal(streakFromDays(["2026-12-01", "2026-11-30", "2026-11-29"], "2026-12-01"), 3);
    assert.equal(streakFromDays(["2026-11-30", "2026-11-29"], "2026-12-01"), 2);
    assert.equal(streakFromDays(["2026-11-28"], "2026-12-01"), 0);
  });

  it("names an ISO week", () => {
    assert.match(weekKey(new Date("2026-12-01T12:00:00.000Z")), /^2026-W\d{2}$/);
  });
});

describe("account validation", () => {
  it("rejects open redirects and weak passwords", () => {
    assert.equal(safeNext("/learn?subject=B1.2"), "/learn?subject=B1.2");
    assert.equal(safeNext("https://evil.example"), "/dashboard");
    assert.equal(safeNext("//evil.example"), "/dashboard");
    assert.equal(validateEmail("not-an-email"), "Enter a valid email address.");
    assert.equal(validatePassword("short"), "Use at least 8 characters.");
    assert.equal(validateName("A"), "Enter your full name.");
    assert.equal(normalizeRecoveryCode("abcd-efgh"), "ABCDEFGH");
  });
});
