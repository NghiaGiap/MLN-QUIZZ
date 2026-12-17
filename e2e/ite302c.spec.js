import { test, expect } from "@playwright/test";

test("the current ITE PDF replaces the previous exam seasons with English cards and no explanation", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/ITE302c/);
  await expect(page.getByLabel("Thống kê ôn tập")).toContainText("240");
  await expect(page.locator(".question-title")).toHaveAttribute("lang", "en");
  await expect(page.locator(".option-copy").first()).toHaveAttribute(
    "lang",
    "en",
  );
  await page.getByRole("searchbox").fill("234");
  for (const key of ["A", "B", "C"])
    await page.locator(`.question-card input[value="${key}"]`).check();
  await page
    .getByRole("button", { name: "Kiểm tra đáp án", exact: true })
    .click();
  await expect(page.locator(".answer-feedback")).toContainText("Chính xác.");
  await expect(page.locator(".explanation")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Xem ảnh đề gốc" })).toHaveCount(
    0,
  );
  await page.goto("/?mon=mln122");
  await expect(page).toHaveTitle(/ITE302c/);
  await expect(page.getByLabel("Thống kê ôn tập")).toContainText("240");
  await expect(page.locator("body")).not.toContainText("Kinh tế chính trị");
});
