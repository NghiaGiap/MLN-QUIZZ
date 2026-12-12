import { test, expect } from "@playwright/test";

test("ITE302c opens by default and FA25 cards keep the source option order", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/ITE302c/);
  await expect(page.getByLabel("Thống kê ôn tập")).toContainText("360");

  const search = page.getByRole("searchbox");
  await search.fill("FA25 RE");
  await expect(page.getByRole("link", { name: "Xem ảnh đề gốc" }))
    .toHaveAttribute("href", /ite302c-fa25-fe-re_01-webp\.75991\//);
  await expect(page.getByText("What explainability risk comes with self-learning models?"))
    .toBeVisible();
  await expect(page.getByText("Their internal path to an output can be opaque."))
    .toBeVisible();

  await search.fill("360");
  await page.locator('.question-card input[value="B"]').check();
  await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
  await expect(page.getByRole("status")).toContainText("Đáp án tham khảo B, C");
  const explanation = page.getByText("Giải thích đáp án", { exact: true });
  await expect(page.locator(".explanation")).not.toHaveAttribute("open", "");
  await explanation.click();
  await expect(page.locator(".explanation p")).toBeVisible();
  await expect(page.locator(".explanation p")).toContainText("trách nhiệm");

  await page.reload();
  await expect(page.locator('.question-card input[value="B"]')).toBeChecked();
  await expect(page.getByRole("status")).toContainText("B, C");
});
