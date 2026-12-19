import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createExam } from "../src/lib/quiz.js";
import { createStudySession } from "../src/lib/study.js";

const bank = JSON.parse(
  readFileSync(new URL("../src/data/questions.json", import.meta.url)),
);
const storageKey = "ite302c-exam-v2";
const studyStorageKey = "ite302c-study-v2";

test("dragging answer text highlights it without choosing the answer", async ({
  page,
}) => {
  await page.goto("/");
  const answer = page.locator(".option").filter({
    has: page.locator(`input[value="${bank[0].correct[0]}"]`),
  });
  const copy = answer.locator(".option-copy");
  const input = answer.locator("input");

  async function highlightAnswer() {
    await copy.scrollIntoViewIfNeeded();
    const { left, right, top, height } = await copy.evaluate((element) => {
      const range = document.createRange();
      range.setStart(element.firstChild, 0);
      range.setEnd(element.firstChild, 13);
      return range.getClientRects()[0].toJSON();
    });
    const y = top + height / 2;
    await page.mouse.move(left + 1, y);
    await page.mouse.down();
    await page.mouse.move(right - 1, y, { steps: 8 });
    await page.mouse.up();
    expect(await page.evaluate(() => window.getSelection().toString())).toMatch(
      /challenge/i,
    );
  }

  await highlightAnswer();
  await expect(input).not.toBeChecked();
  await copy.click();
  await expect(input).toBeChecked();
  await page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Chính xác.");
  await highlightAnswer();
  await expect(input).toBeDisabled();
});

test("reset all requires confirmation, preserves individual retry and exam, and stays reset after reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Thi thử", exact: true }).click();
  await page
    .getByRole("button", { name: "Bắt đầu làm bài", exact: true })
    .click();
  await page.locator('.question-card input[value="A"]').check();
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  const examBefore = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    storageKey,
  );
  await page.getByRole("button", { name: "Ôn tập", exact: true }).click();
  for (const question of bank.slice(0, 2)) {
    await page.getByRole("searchbox").fill(question.id);
    for (const key of question.correct)
      await page.locator(`.question-card input[value="${key}"]`).check();
    await page
      .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
      .click();
  }
  await page.getByRole("button", { name: "Làm lại", exact: true }).click();
  const singleReset = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    studyStorageKey,
  );
  expect(singleReset.checked).toEqual({ 1: true });
  expect(singleReset.answers["1"]).toEqual(bank[0].correct);
  expect(singleReset.answers["2"]).toEqual([]);
  await page.getByRole("button", { name: "Xáo câu hỏi", exact: true }).click();
  await page.getByRole("searchbox").fill(bank.at(-1).id);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(
      page.getByRole("button", { name: "Reset tất cả", exact: true }),
    ).toBeVisible();
  }
  const before = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    studyStorageKey,
  );
  await page.getByRole("button", { name: "Reset tất cả", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("tiến độ ôn tập");
  await dialog.getByRole("button", { name: "Quay lại", exact: true }).click();
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)),
      studyStorageKey,
    ),
  ).toEqual(before);
  await expect(page.getByRole("searchbox")).toHaveValue(bank.at(-1).id);
  await page.getByRole("button", { name: "Reset tất cả", exact: true }).click();
  await dialog
    .getByRole("button", { name: "Reset tất cả", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator(".question-title")).toHaveText(bank[0].question);
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(page.locator(".answer-feedback, .explanation")).toHaveCount(0);
  await expect(page.locator("input:checked")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Về thứ tự ban đầu", exact: true }),
  ).toHaveCount(0);
  const after = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    studyStorageKey,
  );
  expect(after.order).toEqual(bank.map((q) => q.id));
  expect(after.index).toBe(0);
  expect(after.answers).toEqual({});
  expect(after.checked).toEqual({});
  for (const q of bank)
    expect(after.optionOrders[q.id]).not.toEqual(before.optionOrders[q.id]);
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)),
      storageKey,
    ),
  ).toEqual(examBefore);
  await page.reload();
  await page.getByRole("button", { name: "Ôn tập", exact: true }).click();
  await expect(page.locator(".question-title")).toHaveText(bank[0].question);
  await expect(page.locator(".answer-feedback")).toHaveCount(0);
  const stats = page.getByRole("region", { name: "Thống kê ôn tập" });
  await expect(stats).toContainText("0%");
  await expect(stats).toContainText(`0 / ${bank.length}`);
});

test("study restores the current card, shuffled order, answers and feedback after reload and reopening", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page
    .locator(`.question-card input[value="${bank[0].correct[0]}"]`)
    .check();
  await page
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  const choices = await page.locator(".option-copy").allTextContents();
  await page.locator('.question-card input[value="B"]').check();
  await page.reload();
  await expect(page.locator(".question-title")).toHaveText(bank[1].question);
  await expect(page.locator('.question-card input[value="B"]')).toBeChecked();
  expect(await page.locator(".option-copy").allTextContents()).toEqual(choices);
  await page.getByRole("button", { name: "Câu trước", exact: true }).click();
  await expect(page.locator(".answer-feedback")).toContainText("Chính xác.");
  await expect(page.locator(".explanation")).toHaveCount(0);
  await page.getByRole("button", { name: "Xáo câu hỏi", exact: true }).click();
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  const title = await page.locator(".question-title").innerText();
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    studyStorageKey,
  );
  const reopened = await context.newPage();
  await page.close();
  await reopened.goto("/");
  await expect(reopened.locator(".question-title")).toHaveText(title);
  expect(
    await reopened.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)).order,
      studyStorageKey,
    ),
  ).toEqual(saved.order);
  await expect(
    reopened.getByRole("button", { name: "Về thứ tự ban đầu", exact: true }),
  ).toBeVisible();
  await reopened.getByRole("searchbox").fill(bank.at(-1).id);
  await reopened.reload();
  await expect(reopened.getByRole("searchbox")).toHaveValue(bank.at(-1).id);
  await expect(reopened.locator(".question-title")).toHaveText(
    bank.at(-1).question,
  );
  await reopened
    .getByRole("button", { name: "Về thứ tự ban đầu", exact: true })
    .click();
  await expect(reopened.locator(".answer-feedback")).toContainText(
    "Chính xác.",
  );
  await reopened.getByRole("button", { name: "Làm lại", exact: true }).click();
  const retryChoices = await reopened.locator(".option-copy").allTextContents();
  await reopened.reload();
  await expect(reopened.locator(".answer-feedback")).toHaveCount(0);
  await expect(reopened.locator("input:checked")).toHaveCount(0);
  expect(await reopened.locator(".option-copy").allTextContents()).toEqual(
    retryChoices,
  );
});

test("invalid saved study data is ignored, and blocked storage leaves practice usable", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(
    (key) => localStorage.setItem(key, '{"order":null}'),
    studyStorageKey,
  );
  await page.reload();
  await expect(page.locator(".question-title")).toHaveText(bank[0].question);
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
    Storage.prototype.setItem = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
  });
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("lưu");
  await page
    .locator(`.question-card input[value="${bank[0].correct[0]}"]`)
    .check();
  await page
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await expect(page.locator(".answer-feedback")).toContainText("Chính xác.");
});

test("practice checks wrong/right choices, keeps feedback on navigation, and shuffles", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Kiểm tra đáp án", exact: true }),
  ).toBeDisabled();
  const initialOrder = await page.locator(".option-copy").allTextContents();
  expect(await page.locator(".option-letter").allTextContents()).toEqual([
    "A",
    "B",
    "C",
    "D",
  ]);
  await page.locator('.question-card input[value="A"]').check();
  await page
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Chưa chính xác");
  await expect(page.getByRole("status")).toContainText("Đáp án đúng:");
  await page.getByRole("button", { name: "Làm lại", exact: true }).click();
  const retryOrder = await page.locator(".option-copy").allTextContents();
  expect(retryOrder).not.toEqual(initialOrder);
  expect(await page.locator(".option-letter").allTextContents()).toEqual([
    "A",
    "B",
    "C",
    "D",
  ]);
  const rightOption = page
    .locator(".option")
    .filter({ has: page.locator(`input[value="${bank[0].correct[0]}"]`) });
  const rightLabel = await rightOption.locator(".option-letter").innerText();
  await page
    .locator(`.question-card input[value="${bank[0].correct[0]}"]`)
    .check();
  await page
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Chính xác.");
  await expect(page.getByRole("status")).toContainText(
    `Đáp án đúng: ${rightLabel}`,
  );
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  await page.getByRole("button", { name: "Câu trước", exact: true }).click();
  await expect(
    page.locator(`.question-card input[value="${bank[0].correct[0]}"]`),
  ).toBeChecked();
  expect(await page.locator(".option-copy").allTextContents()).toEqual(
    retryOrder,
  );
  await page.getByRole("button", { name: "Xáo câu hỏi", exact: true }).click();
  await expect(
    page.getByText("Đã xáo thứ tự câu hỏi.", { exact: false }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("restore original question order clears search and preserves checked answers", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto("/");
  const restore = page.getByRole("button", {
    name: "Về thứ tự ban đầu",
    exact: true,
  });
  await expect(restore).toHaveCount(0);
  const initialChoices = await page.locator(".option-copy").allTextContents();
  await page
    .locator(`.question-card input[value="${bank[0].correct[0]}"]`)
    .check();
  await page
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await page.getByRole("button", { name: "Xáo câu hỏi", exact: true }).click();
  await expect(page.locator(".question-title")).not.toHaveText(
    bank[0].question,
  );
  await expect(restore).toBeVisible();
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByRole("searchbox").fill(bank.at(-1).id);
  await restore.click();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(restore).toHaveCount(0);
  await expect(page.locator(".question-title")).toHaveText(bank[0].question);
  await expect(page.locator(".answer-feedback")).toContainText("Chính xác.");
  await expect(
    page.locator(`.question-card input[value="${bank[0].correct[0]}"]`),
  ).toBeChecked();
  expect(await page.locator(".option-copy").allTextContents()).toEqual(
    initialChoices,
  );
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  await expect(page.locator(".question-title")).toHaveText(bank[1].question);
});

test("search finds source IDs, multiple answers require the full set, and empty state recovers", async ({
  page,
}) => {
  await page.goto("/");
  const multi = bank.find((q) => q.correct.length > 1);
  const search = page.getByRole("searchbox");
  await search.fill(multi.id);
  await expect(page.locator(".question-title")).toHaveText(multi.question);
  await page
    .locator(`.question-card input[value="${multi.correct[0]}"]`)
    .check();
  await page
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Chưa chính xác");
  await page.getByRole("button", { name: "Làm lại", exact: true }).click();
  for (const key of multi.correct)
    await page.locator(`.question-card input[value="${key}"]`).check();
  await page
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("Chính xác.");
  await search.fill(bank.at(-1).id);
  await expect(page.locator(".question-title")).toHaveText(
    bank.at(-1).question,
  );
  await search.fill("khong-co-cau-hoi-xyz");
  await expect(
    page.getByRole("heading", { name: "Chưa tìm thấy câu phù hợp" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Xem toàn bộ câu hỏi" }).click();
  await expect(page.locator(".question-title")).toHaveText(bank[0].question);
});

test("exam samples 60 unique questions, persists choices/index/deadline, and grades on submit", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Thi thử", exact: true }).click();
  await page
    .getByRole("button", { name: "Bắt đầu làm bài", exact: true })
    .click();
  await expect(page.getByRole("timer")).toContainText(/(50:00|49:5\d)/);
  await expect(page.locator(".question-grid button")).toHaveCount(60);
  await expect(page.locator(".answer-feedback")).toHaveCount(0);
  await expect(page.locator(".explanation")).toHaveCount(0);
  const initial = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    storageKey,
  );
  expect(new Set(initial.ids).size).toBe(60);
  expect(initial.endsAt - initial.startedAt).toBe(3_000_000);
  const first = bank.find((q) => q.id === initial.ids[0]);
  const mark = page.getByRole("button", { name: "Đánh dấu", exact: true });
  const markedFirst = page.getByRole("button", {
    name: "Đến câu 1, đã chọn, đã đánh dấu",
    exact: true,
  });
  await mark.focus();
  await page.keyboard.press("Space");
  await expect(mark).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("button", {
      name: "Đến câu 1, chưa trả lời, đã đánh dấu",
      exact: true,
    }),
  ).toBeVisible();
  for (const key of first.correct)
    await page.locator(`.question-card input[value="${key}"]`).check();
  await expect(markedFirst).toBeVisible();
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  await page.reload();
  await expect(page.locator(".question-title")).toHaveText(
    bank.find((q) => q.id === initial.ids[1]).question,
  );
  const restored = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    storageKey,
  );
  expect(restored.endsAt).toBe(initial.endsAt);
  expect(restored.ids).toEqual(initial.ids);
  expect(restored.optionOrders).toEqual(initial.optionOrders);
  expect(restored.answers[first.id].sort()).toEqual(first.correct.toSorted());
  expect(restored.markedIds).toEqual([first.id]);
  await expect(mark).toHaveAttribute("aria-pressed", "false");
  await mark.click();
  await mark.click();
  await expect(mark).toHaveAttribute("aria-pressed", "false");
  await markedFirst.click();
  await expect(mark).toHaveAttribute("aria-pressed", "true");
  for (const width of [320, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(mark).toBeVisible();
  }
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "Còn 59 câu chưa trả lời",
  );
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Nộp bài", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Kết quả bài thi" }),
  ).toContainText("0.17");
  await expect(page.locator(".result-stats")).toContainText("59");
  await expect(page.locator(".option.correct")).toHaveCount(
    bank.find((q) => q.id === initial.ids[1]).correct.length,
  );
  await expect(page.locator(".answer-feedback")).toContainText("Đáp án đúng:");
  await expect(page.locator(".explanation")).toHaveCount(0);
  await expect(page.locator(".question-card input").first()).toBeDisabled();
  await expect(mark).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Đến câu 1, đúng, đã đánh dấu", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Làm đề mới" }).click();
  await page.getByRole("button", { name: "Tạo đề mới", exact: true }).click();
  await expect(page.getByRole("timer")).toContainText(/(50:00|49:5\d)/);
  const next = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    storageKey,
  );
  expect(next.answers).toEqual({});
  expect(next.markedIds).toEqual([]);
  expect(next.ids).not.toEqual(initial.ids);
});

test("timer auto-submits at 50 minutes and an expired saved exam cannot restart on reload", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Thi thử", exact: true }).click();
  await page
    .getByRole("button", { name: "Bắt đầu làm bài", exact: true })
    .click();
  await page.getByRole("button", { name: "Ôn tập", exact: true }).click();
  await page.clock.fastForward(50 * 60 * 1000);
  await page.getByRole("button", { name: "Thi thử", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Hết giờ. Bài đã được nộp." }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Kết quả bài thi" }),
  ).toContainText("0.00");
  await expect(page.getByRole("timer")).toHaveCount(0);
  await page.reload();
  await page.getByRole("button", { name: "Thi thử", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Hết giờ. Bài đã được nộp." }),
  ).toBeVisible();
  await expect(page.locator(".question-card input").first()).toBeDisabled();
});

test("expired unsent saved exam is graded immediately when reopened; invalid storage is ignored", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Thi thử", exact: true }).click();
  await page
    .getByRole("button", { name: "Bắt đầu làm bài", exact: true })
    .click();
  await page.evaluate((key) => {
    const exam = JSON.parse(localStorage.getItem(key));
    exam.startedAt = Date.now() - 3_001_000;
    exam.endsAt = exam.startedAt + 3_000_000;
    localStorage.setItem(key, JSON.stringify(exam));
  }, storageKey);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Hết giờ. Bài đã được nộp." }),
  ).toBeVisible();
  await page.evaluate(
    (key) => localStorage.setItem(key, "{broken"),
    storageKey,
  );
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Học chắc, từng câu một." }),
  ).toBeVisible();
});

test("layouts fit 320, 390, 768, 1024 and 1440px, and keyboard can reach choices", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator(".question-title")).toBeVisible();
  }
  await page.getByRole("radio", { name: /^A / }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: /^B / })).toBeChecked();
  await expect(page.locator('a[href*=".pdf"]')).toHaveCount(0);
});

test("source cards crossing pages and cards with three choices show only answer feedback", async ({
  page,
}) => {
  await page.goto("/");
  for (const id of ["8", "57", "73", "234", "240"]) {
    const question = bank.find((q) => q.id === id);
    await page.getByRole("searchbox").fill(id);
    await expect(page.locator(".question-title")).toHaveText(question.question);
    await expect(page.locator(".option-copy")).toHaveCount(
      question.options.length,
    );
    for (const key of question.correct)
      await page.locator(`.question-card input[value="${key}"]`).check();
    await page
      .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
      .click();
    await expect(page.locator(".answer-feedback")).toContainText("Chính xác.");
    await expect(page.locator(".explanation")).toHaveCount(0);
    await expect(
      page.getByRole("region", { name: "Giải thích đáp án" }),
    ).toHaveCount(0);
  }
  await expect(page.locator("body")).not.toContainText("MLN122");
  await expect(page.locator("body")).not.toContainText("Kinh tế chính trị");
  await expect(page.locator('a[href*=".pdf"]')).toHaveCount(0);
});

test("ITE single and multiple-answer source keys grade correctly after answer shuffling", async ({
  page,
}) => {
  await page.goto("/");
  for (const id of [
    "1",
    "2",
    "23",
    "35",
    "44",
    "72",
    "82",
    "91",
    "99",
    "100",
    "103",
    "214",
    "234",
  ]) {
    const question = bank.find((q) => q.id === id);
    await page.getByRole("searchbox").fill(id);
    expect(await page.locator(".option-letter").allTextContents()).toEqual(
      "ABCDE".slice(0, question.options.length).split(""),
    );
    for (const key of question.correct)
      await page.locator(`.question-card input[value="${key}"]`).check();
    await page
      .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
      .click();
    await expect(page.locator(".answer-feedback")).toContainText("Chính xác.");
    await expect(page.locator(".option.correct")).toHaveCount(
      question.correct.length,
    );
    await expect(page.locator(".explanation")).toHaveCount(0);
  }
  await expect(
    page.getByRole("region", { name: "Thống kê ôn tập" }),
  ).toContainText("100%");
  await page.getByRole("searchbox").fill("1");
  await page.getByRole("button", { name: "Làm lại", exact: true }).click();
  await page.locator('.question-card input[value="A"]').check();
  await page
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await expect(page.locator(".answer-feedback")).toContainText(
    "Chưa chính xác",
  );
  await page.getByRole("button", { name: "Thi thử", exact: true }).click();
  await expect(page.locator(".exam-setup")).toContainText("240");
});

test("the ITE PDF starts independently from MLN and previous ITE study sessions and exams", async ({
  page,
}) => {
  const study = createStudySession(bank);
  study.index = 5;
  study.answers = { 1: bank[0].correct };
  study.checked = { 1: true };
  const exam = createExam(bank);
  await page.addInitScript(
    ({ study, exam }) => {
      localStorage.setItem("mln122-study-v1", JSON.stringify(study));
      localStorage.setItem("mln122-exam-v2", JSON.stringify(exam));
      localStorage.setItem("ite302c-study-v1", JSON.stringify(study));
      localStorage.setItem("ite302c-exam-v1", JSON.stringify(exam));
    },
    { study, exam },
  );
  await page.goto("/");
  await expect(page).toHaveTitle(/ITE302c/);
  await expect(page.locator(".question-title")).toHaveText(bank[0].question);
  await expect(page.locator(".answer-feedback")).toHaveCount(0);
  await expect(page.getByRole("timer")).toHaveCount(0);
  const stored = await page.evaluate(
    ({ key }) => ({
      current: JSON.parse(localStorage.getItem(key)),
      oldStudy: JSON.parse(localStorage.getItem("mln122-study-v1")),
      oldExam: JSON.parse(localStorage.getItem("mln122-exam-v2")),
      oldIteStudy: JSON.parse(localStorage.getItem("ite302c-study-v1")),
      oldIteExam: JSON.parse(localStorage.getItem("ite302c-exam-v1")),
    }),
    { key: studyStorageKey },
  );
  expect(stored.current.index).toBe(0);
  expect(stored.current.answers).toEqual({});
  expect(stored.oldStudy).toEqual(study);
  expect(stored.oldExam).toEqual(exam);
  expect(stored.oldIteStudy).toEqual(study);
  expect(stored.oldIteExam).toEqual(exam);
});
