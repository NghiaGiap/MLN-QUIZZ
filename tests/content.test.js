import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { createExam, STORAGE_KEY } from "../src/lib/quiz.js";
import { STUDY_STORAGE_KEY } from "../src/lib/study.js";

const bank = JSON.parse(
  readFileSync(new URL("../src/data/questions.json", import.meta.url)),
);

test("all 240 ITE source cards have valid choices and keys without explanations", () => {
  assert.equal(bank.length, 240);
  assert.deepEqual(
    bank.map((q) => q.id),
    Array.from({ length: 240 }, (_, i) => String(i + 1)),
  );
  assert.equal(bank.filter((q) => q.correct.length === 1).length, 167);
  assert.equal(bank.filter((q) => q.correct.length > 1).length, 73);
  for (const q of bank) {
    assert.ok(q.question.trim());
    assert.ok(q.options.length >= 3 && q.options.length <= 5);
    assert.equal(new Set(q.options.map((o) => o.key)).size, q.options.length);
    assert.ok(q.options.every((o) => o.text.trim()));
    assert.ok(
      q.correct.length &&
        q.correct.every((key) => q.options.some((o) => o.key === key)),
    );
    assert.equal(q.explanation, undefined);
    assert.equal(q.note, undefined);
    assert.equal(q.variantOf, undefined);
    assert.equal(q.reviewNote, undefined);
  }
});

test("ITE answer keys preserve uppercase, lowercase, multi-answer and final-page source cards", () => {
  const expected = {
    1: "B",
    2: "AC",
    3: "AB",
    4: "B",
    6: "AD",
    8: "BD",
    23: "BCD",
    35: "BC",
    44: "ABE",
    57: "D",
    72: "CD",
    82: "B",
    91: "ABD",
    99: "D",
    100: "C",
    103: "CD",
    214: "CDE",
    234: "ABC",
    240: "D",
  };
  for (const [id, answer] of Object.entries(expected))
    assert.deepEqual(
      bank.find((q) => q.id === id).correct,
      answer.split(""),
      id,
    );
});

test("cross-page options and the displaced source marker are imported without losing content", () => {
  const byId = Object.fromEntries(bank.map((q) => [q.id, q]));
  assert.match(byId["1"].question, /AI black box problem/);
  assert.equal(byId["8"].options.length, 4);
  assert.equal(
    byId["8"].options[3].text,
    "They can automate very complex operations.",
  );
  assert.equal(
    byId["57"].options[3].text,
    "The American Medical Association's definition of AI as augmented intelligence",
  );
  assert.equal(byId["82"].options[0].text, "COPPA");
  assert.match(byId["73"].question, /explainability\?$/);
  assert.equal(byId["234"].options.length, 3);
  assert.match(byId["240"].options[3].text, /Accredible profile/);
  for (const q of bank)
    assert.doesNotMatch(
      q.question,
      /1 point|Question \d+|quizlet\.com|\d+ \/ 69/,
    );
});

test("random ITE exams use the whole bank and still respect explicit ineligible fixtures", () => {
  const restricted = bank.map((q, i) => ({ ...q, examEligible: i >= 15 }));
  for (let i = 0; i < 10; i++) {
    const exam = createExam(bank);
    assert.equal(exam.ids.length, 60);
    assert.equal(new Set(exam.ids).size, 60);
    const limited = createExam(restricted);
    assert.ok(
      limited.ids.every(
        (id) => restricted.find((q) => q.id === id).examEligible,
      ),
    );
  }
  assert.throws(() =>
    createExam(bank.map((q) => ({ ...q, examEligible: false }))),
  );
});

test("the verified PDF is archived outside the served web files", () => {
  const source = readFileSync(
    new URL("../data/reference/ITE.pdf", import.meta.url),
  );
  const report = JSON.parse(
    readFileSync(new URL("../data/ite-content-report.json", import.meta.url)),
  );
  assert.equal(
    createHash("sha256").update(source).digest("hex"),
    "b295bb69d6d5b522167e07b891a336c891e5190245ea389c5511955db9088e15",
  );
  assert.equal(report.questionCount, 240);
  assert.equal(report.pageCount, 69);
  assert.equal(report.answerColumnVerified, true);
  assert.equal(
    existsSync(new URL("../public/source.pdf", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../public/ITE.pdf", import.meta.url)),
    false,
  );
});

test("ITE storage is isolated from previous MLN progress and exams", () => {
  assert.equal(STORAGE_KEY, "ite302c-exam-v2");
  assert.equal(STUDY_STORAGE_KEY, "ite302c-study-v2");
});
