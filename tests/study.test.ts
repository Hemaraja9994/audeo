import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { SAMPLE_QUESTIONS } from "../lib/samples";
import { CHAPTER_SESSION_SIZE, balancedPaper, latestAttempts, matchingQuestions, streakFromDays, weekKey, weeklyQuestionIds } from "../lib/study";
import { CHAPTERS, SUBJECTS, TOTAL_MCQS } from "../lib/subjects";
import { normalizeRecoveryCode, safeNext, validateEmail, validateName, validatePassword } from "../lib/validate";
import { QUESTIONS } from "../worker/bank";

const EXPECTED_BY_CODE: Record<string, number> = {
  "B1.2": 147,
  "B1.4": 98,
  "B2.2": 147,
  "B2.4": 147,
  "B3.2": 147,
  "B3.3": 146,
  "B3.4": 146,
  "B4.2": 146,
  "B4.3": 146,
  "B4.4": 146,
  "B5.3": 146,
  "B5.4": 146,
  "B6.3": 146,
  "B6.4": 146,
};

function sourceFiles(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) found.push(...sourceFiles(full));
    else if (/\.(tsx?|jsx?|mjs)$/.test(entry)) found.push(full);
  }
  return found;
}

describe("question bank", () => {
  it("loads every spreadsheet row onto the 14 subjects and their chapters", () => {
    assert.equal(QUESTIONS.length, 2000);
    assert.equal(QUESTIONS.length, TOTAL_MCQS);
    const ids = new Set<string>();
    const byCode = new Map<string, number>();
    const byChapter = new Map<string, number>();
    let longestChapter = 0;
    for (const question of QUESTIONS) {
      assert.equal(ids.has(question.id), false, question.id);
      ids.add(question.id);
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options).size, 4, question.id);
      assert.ok(question.answer === 0 || question.answer === 1 || question.answer === 2 || question.answer === 3);
      assert.ok(question.stem.length > 0, question.id);
      assert.ok(question.why.length > 0, question.id);
      assert.ok(question.ref.length > 0, question.id);
      const subject = SUBJECTS.find((item) => item.code === question.code);
      assert.ok(subject, question.code);
      assert.ok(question.chapter >= 1 && question.chapter <= subject.chapters, question.id);
      byCode.set(question.code, (byCode.get(question.code) ?? 0) + 1);
      const key = `${question.code}:${question.chapter}`;
      const count = (byChapter.get(key) ?? 0) + 1;
      byChapter.set(key, count);
      if (count > longestChapter) longestChapter = count;
    }
    assert.ok(longestChapter <= CHAPTER_SESSION_SIZE, `longest chapter is ${longestChapter}`);
    for (const subject of SUBJECTS) {
      assert.equal(byCode.get(subject.code), EXPECTED_BY_CODE[subject.code], subject.code);
      assert.equal(byCode.get(subject.code), subject.mcqs, subject.code);
      const titles = CHAPTERS[subject.code];
      assert.equal(titles?.length, subject.chapters, subject.code);
      for (let chapter = 1; chapter <= subject.chapters; chapter += 1) {
        assert.ok((byChapter.get(`${subject.code}:${chapter}`) ?? 0) > 0, `${subject.code} ${chapter}`);
      }
    }
  });

  it("keeps the spreadsheet difficulty mix and case-based clinical items", () => {
    const counts = { Easy: 0, Moderate: 0, Difficult: 0 };
    const blooms = { Remember: 0, Understand: 0, Apply: 0, Analyse: 0 };
    let cases = 0;
    for (const question of QUESTIONS) {
      counts[question.difficulty] += 1;
      blooms[question.bloom] += 1;
      if (question.caseBased) cases += 1;
    }
    assert.deepEqual(counts, { Easy: 725, Moderate: 895, Difficult: 380 });
    assert.deepEqual(blooms, { Remember: 545, Understand: 540, Apply: 677, Analyse: 238 });
    assert.equal(cases, 761);
    const clinical = new Set(["B2.2", "B2.4", "B4.2", "B4.3", "B5.3", "B5.4", "B6.3", "B6.4"]);
    const pool = QUESTIONS.filter((question) => clinical.has(question.code));
    const clinicalCases = pool.filter((question) => question.caseBased).length;
    assert.ok(clinicalCases / pool.length >= 0.25);
  });

  it("copies the three public demo items from the bank without shipping the rest", () => {
    assert.equal(SAMPLE_QUESTIONS.length, 3);
    for (const sample of SAMPLE_QUESTIONS) {
      const question = QUESTIONS.find((item) => item.id === sample.id);
      assert.ok(question, sample.id);
      assert.deepEqual(sample, question);
    }
    const root = path.resolve(".");
    const clientFiles = [
      ...sourceFiles(path.join(root, "app")),
      ...sourceFiles(path.join(root, "components")),
      ...sourceFiles(path.join(root, "lib")),
    ];
    const sampleIds = new Set(SAMPLE_QUESTIONS.map((item) => item.id));
    for (const file of clientFiles) {
      const text = readFileSync(file, "utf8");
      assert.equal(text.includes("data/questions.json"), false, file);
      assert.equal(text.includes("worker/bank"), false, file);
      assert.equal(text.includes("lib/bank"), false, file);
      for (const question of QUESTIONS) {
        if (sampleIds.has(question.id)) continue;
        assert.equal(text.includes(question.id), false, `${file} mentions ${question.id}`);
      }
    }
  });
});

describe("study rules", () => {
  it("filters unseen and past mistakes from the latest attempt only", () => {
    const attempts = latestAttempts([
      { questionId: "AUD-B01-001", correct: false, at: "2026-01-01T00:00:00.000Z" },
      { questionId: "AUD-B01-001", correct: true, at: "2026-02-01T00:00:00.000Z" },
      { questionId: "AUD-B01-002", correct: false, at: "2026-02-02T00:00:00.000Z" },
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
    assert.equal(unseen.some((question) => question.id === "AUD-B01-001"), false);
    const mistakes = matchingQuestions(QUESTIONS, {
      subjects: [],
      difficulties: [],
      blooms: [],
      caseBasedOnly: false,
      unseenOnly: false,
      mistakesOnly: true,
      size: 10,
    }, attempts);
    assert.deepEqual(mistakes.map((question) => question.id), ["AUD-B01-002"]);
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
