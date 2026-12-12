import { test, expect } from "@playwright/test";

test("ITE302c opens by default and FA25 cards keep the source option order", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/ITE302c/);
  await expect(page.getByLabel("Thống kê ôn tập")).toContainText("360");

  const search = page.getByRole("searchbox");
  await search.fill("FA25 RE");
  await expect(page.getByRole("link", { name: "Mở ảnh đề để đọc các phương án" }))
    .toHaveAttribute("href", /ite302c-fa25-fe-re_01-webp\.75991\//);

  await search.fill("360");
  await page.locator('.question-card input[value="B"]').check();
  await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
  await expect(page.getByRole("status")).toContainText("Đáp án tham khảo B, C");
  await expect(page.getByLabel("Giải thích đáp án")).toContainText("trách nhiệm");

  await page.reload();
  await expect(page.locator('.question-card input[value="B"]')).toBeChecked();
  await expect(page.getByRole("status")).toContainText("B, C");
});
